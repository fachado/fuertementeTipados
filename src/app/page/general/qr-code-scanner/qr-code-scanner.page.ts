import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonContent, IonButton, IonIcon, IonCard, IonCardContent, AlertController, ToastController, Platform, IonCardHeader, IonChip, IonLabel, NavController } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { qrCodeOutline, cameraOutline, stopCircleOutline, infiniteOutline } from 'ionicons/icons';
import { BarcodeScanner } from '@capacitor-community/barcode-scanner';
import { JSONQr, dniData1 } from 'src/app/models';
import { AuthService } from 'src/app/services/auth/auth.service';
import { QRCodeScannerService } from 'src/app/services/qRCodeScanenr/q-rcode-scanner.service';

@Component({
  selector: 'app-qr-scanner',
  templateUrl: './qr-code-scanner.page.html',
  styleUrls: ['./qr-code-scanner.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
  ]
})
export class QrCodeScannerPage implements OnInit, OnDestroy {

  processedQrData: JSONQr | null = null;
  scannedData: string = '';
  isScanning: boolean = false;
  cameraPreviewActive: boolean = false;
  isInitializing: boolean = false;
  continuousScanning: boolean = false;
  scanResult: any = null;

  constructor(
    private alertController: AlertController,
    private toastController: ToastController,
    private platform: Platform,
    private navController: NavController,
    private authService: AuthService,
    private qRCodeScannerService: QRCodeScannerService
  ) {
    addIcons({ infiniteOutline, qrCodeOutline, cameraOutline, stopCircleOutline });
  }

  async ngOnInit() {
    console.log('QR Scanner iniciando...');

    // Esperar a que la vista se cargue completamente
    setTimeout(async () => {
      await this.initializeCamera();
    }, 500);
  }

  async ngOnDestroy() {
    console.log('QR Scanner destruyendo...');
    await this.stopCameraPreview();
  }

  private async initializeCamera() {
    this.isInitializing = true;
    console.log('Inicializando cámara...');

    try {
      // Verificar si estamos en un dispositivo real
      if (!this.platform.is('capacitor')) {
        console.warn('No se puede usar la cámara en el navegador');
        this.showToast('Función disponible solo en dispositivo móvil');
        this.isInitializing = false;
        return;
      }

      // Verificar disponibilidad del plugin
      if (!BarcodeScanner) {
        console.error('Plugin BarcodeScanner no disponible');
        this.showToast('Error: Plugin no disponible');
        this.isInitializing = false;
        return;
      }

      // Verificar y solicitar permisos
      console.log('Verificando permisos...');
      const permission = await BarcodeScanner.checkPermission({ force: true });
      console.log('Estado de permisos:', permission);

      if (!permission.granted) {
        if (permission.denied) {
          console.log('Permisos denegados permanentemente');
          this.showPermissionDeniedAlert();
        } else {
          console.log('Solicitando permisos...');
          const newPermission = await BarcodeScanner.checkPermission({ force: true });
          if (!newPermission.granted) {
            this.showPermissionAlert();
            this.isInitializing = false;
            return;
          }
        }
      }

      console.log('Permisos concedidos, iniciando preview...');
      await this.startCameraPreview();

    } catch (error) {
      console.error('Error inicializando cámara:', error);
      this.showToast('Error inicializando cámara: ' + error);
    } finally {
      this.isInitializing = false;
    }
  }

  async startCameraPreview() {
    try {
      console.log('Iniciando preview de cámara...');

      if (this.cameraPreviewActive) {
        console.log('Preview ya está activo');
        return;
      }

      // Detener cualquier escaneo previo
      try {
        await BarcodeScanner.stopScan();
      } catch (e) {
        // Ignorar errores si no hay escaneo activo
      }

      // Preparar la cámara
      console.log('Preparando cámara...');
      await BarcodeScanner.prepare();

      // Hacer que el background sea transparente para ver la cámara
      document.body.classList.add('scanner-active');

      // Configurar estilos para el preview
      const body = document.body;
      body.style.background = 'transparent';

      this.cameraPreviewActive = true;
      console.log('Preview de cámara iniciado exitosamente');

      // Iniciar escaneo automáticamente
      setTimeout(() => {
        if (this.cameraPreviewActive) {
          this.startScan();
        }
      }, 1000);

    } catch (error) {
      console.error('Error iniciando preview:', error);
      this.showToast('Error iniciando cámara: ' + error);
      this.cameraPreviewActive = false;

      // Limpiar clases CSS en caso de error
      document.body.classList.remove('scanner-active');
    }
  }

  async stopCameraPreview() {
    try {
      console.log('Deteniendo preview de cámara...');

      if (this.cameraPreviewActive || this.isScanning) {
        await BarcodeScanner.stopScan();

        // Restaurar el background
        document.body.classList.remove('scanner-active');
        document.body.style.background = '';

        this.cameraPreviewActive = false;
        this.isScanning = false;
        console.log('Preview de cámara detenido');
      }
    } catch (error) {
      console.error('Error deteniendo preview:', error);
      // Forzar limpieza en caso de error
      document.body.classList.remove('scanner-active');
      document.body.style.background = '';
      this.cameraPreviewActive = false;
      this.isScanning = false;
    }
  }

  async startScan() {
    try {
      console.log('Iniciando escaneo...');

      if (!this.cameraPreviewActive) {
        console.log('Preview no activo, iniciando...');
        await this.startCameraPreview();
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      if (this.isScanning) {
        console.log('Ya está escaneando');
        return;
      }

      this.isScanning = true;

      console.log('Llamando a BarcodeScanner.startScan()...');
      const result = await BarcodeScanner.startScan();
      console.log('Resultado del escaneo:', result);

      if (result && result.hasContent) {
        console.log('QR detectado:', result.content);
        this.scannedData = result.content;
        this.scanResult = result;

        // Procesar datos
        this.processQrData(result.content);

        // Guardar en localStorage
        localStorage.setItem('qrScannedData', result.content);
        localStorage.setItem('qrScanResult', JSON.stringify(result));

        // Detener cámara
        await this.stopCameraPreview();

        // Mostrar resultado y volver
        setTimeout(() => {
          this.showResultAndGoBack();
        }, 1500);
      } else {
        console.log('No se detectó contenido en el QR');
        this.showToast('No se pudo leer el código QR');
        this.isScanning = false;
      }

    } catch (error) {
      console.error('Error al escanear:', error);
      this.showToast('Error al escanear: ' + error);
      this.isScanning = false;

      // Reintentar si el escaneo continuo está activo
      if (this.continuousScanning && this.cameraPreviewActive) {
        setTimeout(() => {
          this.startScan();
        }, 2000);
      }
    }
  }

  private async restartScanner() {
    try {

      // Mostrar toast de reinicio
      this.showToast('Reiniciando escáner...');

      // Limpiar datos anteriores
      this.scannedData = '';
      this.scanResult = null;
      this.processedQrData = null;

      // Asegurar que el escáner esté detenido
      this.isScanning = false;

      // Si la cámara no está activa, inicializarla
      if (!this.cameraPreviewActive) {
        await this.startCameraPreview();
        // Esperar un poco para que el preview se active
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      // Iniciar nuevo escaneo
      await this.startScan();

    } catch (error) {
      console.error('Error reiniciando escáner:', error);
      this.showToast('Error reiniciando escáner: ' + error);

      // En caso de error, intentar reinicializar completamente
      await this.restartCamera();
    }
  }

  private async showResultAndGoBack() {
    if (!this.scannedData) {
      this.goBack();
      return;
    }

    try {
      const jsonScanedData: JSONQr = JSON.parse(this.scannedData);


      if (this.scannedData.startsWith('00')) {
        const [codigo, apellido, nombre, genero, dni, fechaNacimiento, fechaExpedicion] = this.scannedData.split('@');
        let dniDta: dniData1 = {
          codigo: codigo,
          apellido: apellido,
          nombre: nombre,
          genero: genero,
          dni: dni,
          fechaNacimiento: fechaNacimiento,
          fechaExpedicion: fechaExpedicion,
        }
        this.qRCodeScannerService.setQrData(JSON.stringify(dniDta));
        this.goBack();
      }


      switch (jsonScanedData.type) {
        case "ingresar_al_local":
          await this.handleIngresarAlLocal(jsonScanedData);
          break;

        case "ingresar_a_mesa":
          await this.handleIngresarAMesa(jsonScanedData);
          break;

        default:
          await this.showToast(`Tipo de QR no reconocido: ${jsonScanedData.type}`);
          this.goBack();
          break;
      }

    } catch (error) {
      console.error('Error parsing QR data:', error);
      this.goBack();
    }
  }

  private async handleIngresarAlLocal(jsonScanedData: JSONQr) {
    const alert = await this.createQrAlert(
      jsonScanedData.mensaje,
      () => {
        this.authService.ingresarEnListaDeEspera();
        this.goBack();
      }
    );
    await alert.present();
  }

  private async handleIngresarAMesa(jsonScanedData: JSONQr) {
    try {
      const mesaAsignada = await this.authService.getMesaAsginada(); // Ej: 3
      const mesaQR = parseInt(jsonScanedData.objeto['ID']); // Ej: "3" => 3

      if (isNaN(mesaQR)) {
        await this.showToast('El código QR no contiene una mesa válida');
        this.goBack();
        return;
      }

      // Si el cleinte quiere exacanear el QR de una mesa y no fue asignado
      if (!(await this.authService.estaEnListaDeEspera())) {
        await this.showToast('Lo sentimos, el maitre debe asignarte una mesa antes');
        this.goBack();
        return;
      }


      // Si la mesa QR no coincide con la asignada
      if (mesaQR !== mesaAsignada) {
        await this.showToast('Lo sentimos, esta mesa no fue asignada a su nombre');
        this.goBack();
        return;
      }


      // Si coinciden, mostrar el alert para confirmar
      const alert = await this.createQrAlert(
        jsonScanedData.mensaje,
        async () => {
          await this.authService.sentarseEnMesa();
          this.goBack();
        },

      );

      await alert.present();

    } catch (error) {
      console.error('Error verificando mesa asignada:', error);
      await this.showToast('Error verificando mesa asignada');
      this.goBack();
    }
  }

  private async createQrAlert(message: string, acceptHandler: () => void) {
    return await this.alertController.create({
      header: '✅ QR Escaneado',
      message: message,
      buttons: [
        {
          text: 'Aceptar',
          handler: acceptHandler
        },
        {
          text: 'Volver a escanear',
          handler: async () => {
            await this.restartScanner();
          }
        }
      ]
    });
  }



  // Método para volver a la página anterior
  goBack() {
    this.navController.back();
  }

  async toggleCamera() {
    if (this.isInitializing) {
      return;
    }

    if (this.cameraPreviewActive) {
      await this.stopCameraPreview();
    } else {
      await this.startCameraPreview();
    }
  }

  async restartCamera() {
    console.log('Reiniciando cámara...');
    await this.stopCameraPreview();
    await new Promise(resolve => setTimeout(resolve, 1000));
    await this.initializeCamera();
  }

  stopContinuousScanning() {
    this.continuousScanning = false;
    this.isScanning = false;
  }

  startContinuousScanning() {
    this.continuousScanning = true;
    if (this.cameraPreviewActive && !this.isScanning) {
      this.startScan();
    }
  }

  private processQrData(rawData: string) {
    try {
      console.log('Procesando datos QR:', rawData);
      // Aquí implementarías el procesamiento con tu servicio
      // this.processedQrData = this.qrDataService.transformQrToJSON(rawData);

      // Por ahora, solo guardamos los datos raw
      this.processedQrData = {
        type: 'text',
        mensaje: 'Datos QR procesados',
        objeto: { content: rawData, length: rawData.length }
      };

    } catch (error) {
      console.error('Error procesando datos QR:', error);
      this.processedQrData = {
        type: 'error',
        mensaje: 'Error procesando datos',
        objeto: { rawData: rawData, error: error }
      };
    }
  }

  private async showPermissionAlert() {
    const alert = await this.alertController.create({
      header: 'Permisos necesarios',
      message: 'Se necesita acceso a la cámara para escanear códigos QR.',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
            this.goBack();
          }
        },
        {
          text: 'Permitir',
          handler: async () => {
            await this.initializeCamera();
          }
        }
      ]
    });
    await alert.present();
  }

  private async showPermissionDeniedAlert() {
    const alert = await this.alertController.create({
      header: 'Permisos denegados',
      message: 'Los permisos de cámara han sido denegados. Ve a la configuración de la app para habilitarlos.',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
            this.goBack();
          }
        },
        {
          text: 'Ir a Configuración',
          handler: async () => {
            await BarcodeScanner.openAppSettings();
          }
        }
      ]
    });
    await alert.present();
  }

  private async showToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      position: 'bottom',
      color: 'dark'
    });
    await toast.present();
  }
}