import './global.css';
import React, { useState, useEffect, useRef } from 'react';
import { View, ActivityIndicator, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Asset } from 'expo-asset';
import * as SplashScreen from 'expo-splash-screen';

// Importar Componentes
import Dashboard, { RecentFile } from './components/Dashboard';
import Reader from './components/Reader';
import { CustomAlert, CustomAlertModal } from './components/CustomAlert';
import { ReadingNote } from './components/Notes';

// Prevenir que la pantalla de carga nativa se oculte sola
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [appReady, setAppReady] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<'dashboard' | 'reader'>('dashboard');
  const [recentFiles, setHistory] = useState<RecentFile[]>([]);
  const historyRef = useRef<RecentFile[]>([]);
  const setRecentFiles = (files: RecentFile[]) => {
    historyRef.current = files;
    setHistory(files);
  };
  const [globalTheme, setGlobalTheme] = useState<'light' | 'dark' | 'sepia' | 'forest'>('light');

  // Estado del archivo PDF abierto
  const [selectedPdf, setSelectedPdf] = useState<{ uri: string; name: string } | null>(null);
  const [initialPage, setInitialPage] = useState(1);
  const [initialViewMode, setInitialViewMode] = useState<'original' | 'text'>('original');
  const [notes, setNotes] = useState<ReadingNote[]>([]);

  // Inicializar recursos y cargar historial
  useEffect(() => {
    async function initApp() {
      try {
        await Promise.all([copyAssetsToDocDir(), loadSettingsAndHistory()]);
      } catch (err) {
        console.error("Error durante la inicialización:", err);
        CustomAlert.alert("Error", "Ocurrió un error al preparar el lector local.");
      } finally {
        setAppReady(true);
        // Ocultar pantalla de carga nativa
        await SplashScreen.hideAsync();
      }
    }
    initApp();
  }, []);

  // Copiar archivos del visor de PDF.js desde assets al DocumentDirectory (Soluciona problemas de permisos locales en WebView)
  const copyAssetsToDocDir = async () => {
    try {
      const assets = {
        'viewer.html': require('./assets/pdf_viewer/viewer.html'),
        'pdf.min.js': require('./assets/pdf_viewer/pdf.js.pdf'),
        'pdf.worker.min.js': require('./assets/pdf_viewer/pdf.worker.js.pdf'),
      };

      const targetDir = `${FileSystem.documentDirectory}pdf_viewer/`;
      const dirInfo = await FileSystem.getInfoAsync(targetDir);

      // Creamos la carpeta si no existe
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(targetDir, { intermediates: true });
      }

      // Cada recurso se renueva solo cuando cambia su contenido o falta en disco.
      await Promise.all(Object.entries(assets).map(async ([filename, module]) => {
        const asset = Asset.fromModule(module);
        const dest = targetDir + filename;
        const key = '@superreader_asset_' + filename;
        const [info, hash] = await Promise.all([
          FileSystem.getInfoAsync(dest), AsyncStorage.getItem(key)
        ]);
        if (info.exists && info.size > 0 && asset.hash && hash === asset.hash) return;
        await asset.downloadAsync();
        if (info.exists) await FileSystem.deleteAsync(dest, { idempotent: true });
        await FileSystem.copyAsync({ from: asset.localUri || asset.uri, to: dest });
        if (asset.hash) await AsyncStorage.setItem(key, asset.hash);
      }));
    } catch (err) {
      console.error("Error al copiar recursos locales:", err);
      throw err;
    }
  };

  // Cargar tema e historial de AsyncStorage
  const loadSettingsAndHistory = async () => {
    try {
      const [[, savedTheme], [, savedHistory], [, savedNotes]] = await AsyncStorage.multiGet([
        '@superreader_theme', '@superreader_history', '@superreader_notes',
      ]);
      if (savedTheme) {
        setGlobalTheme(savedTheme as any);
      }

      if (savedHistory) {
        setRecentFiles(JSON.parse(savedHistory));
      }

      if (savedNotes) {
        setNotes(JSON.parse(savedNotes));
      }
    } catch (err) {
      console.error("Error cargando historial de AsyncStorage:", err);
    }
  };

  // Cambiar tema global y guardarlo
  const handleThemeChange = async (newTheme: 'light' | 'dark' | 'sepia' | 'forest') => {
    try {
      setGlobalTheme(newTheme);
      await AsyncStorage.setItem('@superreader_theme', newTheme);
    } catch (err) {
      console.error("Error guardando tema:", err);
    }
  };

  // Abrir selector de archivos local
  const handlePickNewFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: false
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const selectedAsset = result.assets[0];

      // Creamos la carpeta de documentos guardados si no existe
      const documentsDir = `${FileSystem.documentDirectory}documents/`;
      const dirInfo = await FileSystem.getInfoAsync(documentsDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(documentsDir, { intermediates: true });
      }

      // Nombre de archivo seguro
      const safeName = selectedAsset.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
      const destinationUri = `${documentsDir}${Date.now()}_${safeName}`;

      // Copiamos el archivo al almacenamiento persistente de la app
      await FileSystem.copyAsync({
        from: selectedAsset.uri,
        to: destinationUri
      });

      // Abrir el lector con el archivo copiado
      handleOpenFile(destinationUri, selectedAsset.name, 1);
    } catch (err) {
      console.error("Error seleccionando archivo:", err);
      CustomAlert.alert("Error", "No se pudo abrir o guardar el archivo seleccionado.");
    }
  };

  // Abrir lector de PDF
  const handleOpenFile = (uri: string, name: string, pageProgress: number, viewModeProgress: 'original' | 'text' = 'original') => {
    setSelectedPdf({ uri, name });
    setInitialPage(pageProgress);
    setInitialViewMode(viewModeProgress);
    setCurrentScreen('reader');
  };

  // Actualizar historial al avanzar páginas o abrir archivo
  const updateCurrentFile = async (patch: Partial<RecentFile>) => {
    if (!selectedPdf) return;
    try {
      const history = historyRef.current;
      const existingFile = history.find(file => file.uri === selectedPdf.uri);
      const updatedFile: RecentFile = {
        uri: selectedPdf.uri,
        name: selectedPdf.name,
        page: 1, totalPages: 0,
        ...existingFile, ...patch, lastOpened: new Date().toISOString(),
      };
      const newHistory = [updatedFile, ...history.filter(file => file.uri !== selectedPdf.uri)];
      setRecentFiles(newHistory);
      await AsyncStorage.setItem('@superreader_history', JSON.stringify(newHistory));
    } catch (err) {
      console.error("Error guardando progreso:", err);
    }
  };

  const handlePageChange = (page: number, totalPages: number, viewMode?: 'original' | 'text') =>
    updateCurrentFile({ page, totalPages, ...(viewMode ? { viewMode } : {}) });

  const handleReaderStateChange = (state: { bookmarks: number[]; fontSize: number; scrollDirection: 'vertical' | 'horizontal' }) =>
    updateCurrentFile(state);

  const handleDeleteFile = (uri: string) => {
    const file = recentFiles.find(item => item.uri === uri);
    CustomAlert.alert("Eliminar documento", `\u00bfEliminar \"${file?.name || 'este documento'}\" de la biblioteca?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Eliminar", style: "destructive", onPress: async () => {
        const next = recentFiles.filter(item => item.uri !== uri);
        setRecentFiles(next);
        await AsyncStorage.setItem('@superreader_history', JSON.stringify(next));
        await FileSystem.deleteAsync(uri, { idempotent: true });
      }},
    ]);
  };

  // Limpiar historial de lectura
  const handleClearHistory = async () => {
    CustomAlert.alert(
      "Limpiar Historial",
      "¿Estás seguro de que quieres borrar el historial de lectura? Los archivos guardados localmente en la app se mantendrán en el almacenamiento.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Borrar",
          style: "destructive",
          onPress: async () => {
            try {
              setRecentFiles([]);
              await AsyncStorage.removeItem('@superreader_history');
            } catch (err) {
              console.error("Error borrando historial:", err);
            }
          }
        }
      ]
    );
  };

  // Guardar una nueva nota de lectura (asociada lógicamente por pdfName)
  const handleSaveNote = async (text: string, page: number) => {
    if (!selectedPdf) return;
    try {
      const newNote: ReadingNote = {
        id: Date.now().toString(),
        pdfName: selectedPdf.name,
        date: new Date().toISOString(),
        text: text,
        page: page,
      };
      const updatedNotes = [newNote, ...notes];
      setNotes(updatedNotes);
      await AsyncStorage.setItem('@superreader_notes', JSON.stringify(updatedNotes));
      CustomAlert.alert("Nota Guardada", "Tu reflexión ha sido almacenada con éxito en la pestaña 'Notas'.");
    } catch (err) {
      console.error("Error guardando nota:", err);
    }
  };

  // Eliminar una nota individual
  const handleDeleteNote = async (id: string) => {
    try {
      const updatedNotes = notes.filter(n => n.id !== id);
      setNotes(updatedNotes);
      await AsyncStorage.setItem('@superreader_notes', JSON.stringify(updatedNotes));
    } catch (err) {
      console.error("Error eliminando nota:", err);
    }
  };

  // Callback al restaurar una copia de seguridad con éxito
  const handleRestoreComplete = async (backupData: any) => {
    if (backupData.theme) {
      setGlobalTheme(backupData.theme);
    }
    if (backupData.history) {
      setRecentFiles(backupData.history);
    }
    if (backupData.notes) {
      setNotes(backupData.notes);
    }
  };

  if (!appReady) {
    return (
      <View style={{ flex: 1, backgroundColor: '#121212', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  const outerBgStyle = {
    light: '#F3F7F6',
    dark: '#121212',  // neutral-950
    sepia: '#F4ECD8', // sepia-bg
    forest: '#14241C', // forest-bg
  }[globalTheme];

  const statusBarContentStyle =
    globalTheme === 'dark' || globalTheme === 'forest' ? 'light-content' : 'dark-content';

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: outerBgStyle }}>
        <StatusBar barStyle={statusBarContentStyle} />
        <CustomAlertModal theme={globalTheme} />

        {currentScreen === 'dashboard' ? (
          <Dashboard
            recentFiles={recentFiles}
            notes={notes}
            theme={globalTheme}
            onSelectFile={(uri, name) => {
              // Buscar página de inicio guardada y el modo de vista anterior
              const file = recentFiles.find(f => f.uri === uri);
              handleOpenFile(uri, name, file ? file.page : 1, file?.viewMode || "original");
            }}
            onPickNewFile={handlePickNewFile}
            onClearHistory={handleClearHistory}
            onDeleteFile={handleDeleteFile}
            onToggleTheme={handleThemeChange}
            onDeleteNote={handleDeleteNote}
            onRestoreComplete={handleRestoreComplete}
          />
        ) : (
          selectedPdf && (
            <Reader
              pdfUri={selectedPdf.uri}
              pdfName={selectedPdf.name}
              initialPage={initialPage}
              initialViewMode={initialViewMode}
              initialBookmarks={recentFiles.find(file => file.uri === selectedPdf.uri)?.bookmarks}
              initialFontSize={recentFiles.find(file => file.uri === selectedPdf.uri)?.fontSize}
              initialScrollDirection={recentFiles.find(file => file.uri === selectedPdf.uri)?.scrollDirection}
              theme={globalTheme}
              onBack={() => setCurrentScreen('dashboard')}
              onPageChange={handlePageChange}
              onReaderStateChange={handleReaderStateChange}
              onThemeChange={handleThemeChange}
              onSaveNote={handleSaveNote}
            />
          )
        )}
      </View>
    </SafeAreaProvider>
  );
}
