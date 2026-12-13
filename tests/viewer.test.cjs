const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");
const html = readFileSync(require.resolve("../assets/pdf_viewer/viewer.html"), "utf8");
const script = html.split("<script>")[1].split("</script>")[0];

function viewer(pages) {
  const messages = [];
  let reads = 0;
  const context = vm.createContext({
    window: {
      ReactNativeWebView: { postMessage: (data) => messages.push(JSON.parse(data)) },
      addEventListener() {},
    },
    document: { addEventListener() {}, getElementById: () => null },
    pdfjsLib: { GlobalWorkerOptions: {} },
    setInterval() {},
    setTimeout() {},
    clearTimeout() {},
    mockPdf: {
      numPages: pages.length,
      async getPage(number) {
        reads++;
        const page = pages[number - 1];
        return { getTextContent: async () => ({ items: Array.isArray(page) ? page : [fragment(page, 0)] }) };
      },
    },
  });
  vm.runInContext(script + "\npdfDoc = mockPdf;", context);
  return { context, messages, reads: () => reads };
}

test("El salto comunica la nueva página una sola vez e ignora páginas inválidas", () => {
  const { context, messages } = viewer(["a", "b", "c"]);
  for (const page of [0, 2, 2, 4, 3]) context.goToPage(page);
  assert.deepEqual(messages, [
    { type: "page-changed", page: 2 },
    { type: "page-changed", page: 3 },
  ]);
});

test("La búsqueda ignora acentos y reutiliza el texto de las páginas", async () => {
  const { context, messages, reads } = viewer(["Árbol", "Luna", "árbol y luna"]);
  await context.searchDocument("arbol", 1);
  await context.searchDocument("LUNA", 2);
  assert.deepEqual(
    messages.map((m) => m.pages),
    [
      [1, 3],
      [2, 3],
    ],
  );
  assert.equal(reads(), 3);
});

test("Cerrar la búsqueda evita que llegue un resultado tardío", async () => {
  const { context, messages, reads } = viewer(["uno", "dos"]);
  const pending = context.searchDocument("uno", 1);
  context.handleNativeMessage({ data: '{"type":"cancel-search"}' });
  await pending;
  assert.deepEqual(messages, []);
  assert.equal(reads(), 1);
});

function fragment(str, x, width = str.length * 8, y = 100) {
  return { str, width, height: 16, transform: [16, 0, 0, 16, x, y] };
}

async function readLine(items) {
  const { context } = viewer([items]);
  const container = {};
  context.document.getElementById = () => container;
  await context.loadPageText(1);
  return container.innerText;
}

test("Recupera el título incluso si PDF.js entrega toda la línea en un solo bloque", async () => {
  const raw = "La L a s so om mb br ra a d de el l v vi ie en nt to o";
  assert.equal(await readLine([fragment(raw, 0)]), "La sombra del viento");
  assert.equal(await readLine(raw.split(" ").map((str, i) => fragment(str, i * 20))), "La sombra del viento");
});

test("Reconstruye capas con distintos cortes y permite buscar la frase", async () => {
  const items = [
    fragment("La", 0),
    fragment("L", 0.5),
    fragment("a", 8.5),
    fragment("s", 21),
    fragment("so", 21.5),
    fragment("om", 29),
    fragment("mb", 37.5),
    fragment("br", 45),
    fragment("ra", 53.5),
    fragment("a", 61),
  ];
  assert.equal(await readLine(items), "La sombra");
  const { context, messages } = viewer([items]);
  await context.searchDocument("la sombra", 1);
  assert.deepEqual(messages[0].pages, [1]);
});

test("Respeta letras dobles estrechas, espacios y palabras repetidas", async () => {
  const items = [
    fragment("ca", 0),
    fragment("l", 16, 3),
    fragment("l", 19, 3),
    fragment("e", 22),
    fragment("per", 35),
    fragment("ro", 59),
    fragment("sí", 80),
    fragment("sí", 101),
  ];
  assert.equal(await readLine(items), "calle perro sí sí");
  assert.equal(await readLine([fragment("La la la, llama al perro", 0)]), "La la la, llama al perro");
});

test("Conserva los espacios explícitos y no altera cadenas incompletas", async () => {
  assert.equal(await readLine([fragment("de", 0), fragment(" ", 16, 1), fragment("la", 17)]), "de la");
  assert.equal(await readLine([fragment("a ab bc cd de", 0)]), "a ab bc cd de");
  assert.equal(await readLine([fragment("Título", 0), fragment("Título", 0.6)]), "Título");
});
