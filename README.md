# Tiza
Very very easy programming language where you put blocks, you execute the game and thats all lol.

## Tiza para Debian

Aplicación gráfica para crear y jugar proyectos 2D de Tiza sin conexión. [Editor web](https://tiza-atdev.atdev-dev-9086.chatgpt.site/)

## Instalación

Descarga [tiza.deb](https://tiza-atdev.atdev-dev-9086.chatgpt.site/api/descargas/tiza.deb) y ejecuta en la carpeta de descarga

```sh
sudo apt install ./tiza.deb
tiza
```

Abre un archivo con doble clic o con `tiza Pipo.tiza`. Si el escritorio tiene otro editor predeterminado, usa `xdg-mime default tiza.desktop application/x-tiza`. Ctrl+O abre proyectos, Ctrl+S guarda y Ctrl+Mayús+S guarda una copia. Los proyectos son texto UTF-8 de hasta 100 KB. El editor espera que pulses Ejecutar.

## Compilación

Necesitas Node.js 22, Python 3, dpkg, ImageMagick y desktop-file-utils. Ejecuta `bash scripts/build.sh`. La carpeta dist contiene el paquete de Debian, una versión portátil HTML, un juego y SHA256SUMS.

GitHub Actions compila en main y en solicitudes de cambios. Actualiza la versión en desktop/control y desktop/tiza antes de enviar una etiqueta como v0.4.0 para publicar los archivos en Releases.

Este repositorio contiene la edición local. El servidor de cuentas y la infraestructura de Sites se mantienen aparte.
