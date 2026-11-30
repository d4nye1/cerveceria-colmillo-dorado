# Cervecería Colmillo Dorado — Sitio Web Oficial (v1.0)

> **“El precio de ser leyenda.”**
> Cervecería artesanal mexicana · Tlalnepantla de Baz, Estado de México.

Aplicación web oficial de **Cervecería Colmillo Dorado**, diseñada bajo una identidad visual editorial en negro profundo (`#0B0B0C`) y dorado metálico (`#C89D3C`). Presenta la historia y filosofía de la marca, su catálogo de cervezas artesanales y de temporada, verificación de mayoría de edad (+18), selección de productos en carrito con confirmación y contacto directo mediante formulario en segundo plano y WhatsApp.

---

## Enlaces del Proyecto

- **Sitio en producción (GitHub Pages):** [https://d4nye1.github.io/cerveceria-colmillo-dorado/](https://d4nye1.github.io/cerveceria-colmillo-dorado/)
- **Repositorio GitHub Pages:** `https://github.com/d4nye1/cerveceria-colmillo-dorado`
- **Repositorio Académico / Principal:** `https://github.com/WEB-UACM26II-EDLB/CerveceriaComilloD`

---

## Características Principales (v1.0)

1. **Verificación de Mayoría de Edad (+18):**
   - Filtro de acceso obligatorio conforme a la normativa mexicana (`+18`), con vista de acceso restringido en caso de rechazo y persistencia de sesión.
2. **Inicio Editorial y Narrativa de Marca:**
   - Hero con video ambiental, emblema oficial, manifiesto de **Misión** (*Solo para los dignos*), **Visión** (*Colmillo en casa*), pilares cerveceros, experiencias y sellos de identidad (*Orgullosamente México*, *Calidad de Exportación*, *100% Artesanal*).
3. **Catálogo Artesanal y Detalle de Cerveza (`/cervezas` y `/cervezas/:slug`):**
   - Fichas técnicas con estilo, graduación alcohólica (`% ABV`), amargor (`IBU`), presentación en botella de `355 ml`, notas de cata, maridaje y disponibilidad (`Disponible`, `Próximamente`, `Agotado`).
   - Incluye propuestas de temporada como **Chicha Ale (Temporada)** elaborada con maíz de jora germinado sin cebada ni lúpulo.
4. **La Cervecería y Condiciones Mayoristas (`/cerveceria`):**
   - Estándares de producción artesanal y lineamientos para ventas mayoristas con **compra mínima de $4,000 MXN** (o pedido estándar de 3 a 5 cajas de 24 botellas de 355 ml).
5. **Carrito de Selección (`/carrito`):**
   - Control de cantidades, cálculo automático de subtotales y total estimado en `MXN`, modal de confirmación antes de eliminar productos y enlace directo para concretar el pedido por mensaje.
6. **Contacto Directo y Envío de Correo (`/contacto`):**
   - Integración con **FormSubmit** vía petición HTTP asíncrona (`POST`) para enviar solicitudes directamente a `colmillo.dorado.cerveza@gmail.com` sin abrir clientes externos, además de enlaces directos a WhatsApp, Instagram y Facebook.
7. **Despliegue Dual (GitHub Pages + Docker):**
   - Despliegue continuo automático en GitHub Pages mediante **GitHub Actions** (`--base-href "/cerveceria-colmillo-dorado/"` + fallback SPA `404.html`).
   - Entorno local contenerizado con **Docker Compose + Nginx** en el puerto dedicado **`18420`**.

---

## Stack Tecnológico

- **Frontend:** Angular 19 (Standalone Components, Signals, Router, HttpClient)
- **Estilos:** CSS modular con variables de diseño (`--cd-*`), tipografía editorial y diseño responsivo
- **Servidor Web Local:** Nginx 1.27 Alpine (multi-stage build con Node 22 Alpine)
- **Contenedores:** Docker & Docker Compose
- **CI/CD & Hosting:** GitHub Actions + GitHub Pages
- **Mensajería de Formulario:** FormSubmit AJAX API

---

## Estructura del Proyecto

```text
proyecto finall/
├── .github/
│   └── workflows/
│       └── deploy-gh-pages.yml      # Pipeline CI/CD para despliegue automático en GitHub Pages
├── frontend/
│   ├── public/                      # Recursos estáticos (logo.png, botellaC.jpeg, chicha.jpeg, video-1.mp4, etc.)
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── guards/          # Guards de verificación de edad (+18) y checkout
│   │   │   │   ├── models/          # Interfaces de cervezas, carrito y pedidos
│   │   │   │   └── services/        # BeerService (con respaldo local), CartService, AgeVerificationService
│   │   │   ├── features/
│   │   │   │   ├── age-gate/        # Pantalla de verificación de edad +18
│   │   │   │   ├── brewery/         # Historia, estándar de producción y política mayorista
│   │   │   │   ├── cart/            # Carrito con modal de confirmación de eliminación
│   │   │   │   ├── catalog/         # Catálogo y vista de detalle de cerveza
│   │   │   │   ├── contact/         # Formulario AJAX FormSubmit y canales oficiales
│   │   │   │   └── home/            # Landing editorial con video, misión, visión y pilares
│   │   │   └── shared/
│   │   │       └── components/      # Header, Navbar, Footer y BeerCard
│   │   ├── index.html
│   │   └── main.ts
│   ├── angular.json
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml               # Servicio frontend en puerto dedicado 18420
└── README.md
```

---

## Ejecución en Local

### Opción 1: Con Docker Compose (Recomendada — Puerto `18420`)

El proyecto utiliza el puerto dedicado **`18420`** para evitar colisiones con otros servicios de desarrollo (`8080`, `4200`, `3000`).

```bash
# Construir la imagen sin caché y levantar el contenedor en segundo plano
docker compose build --no-cache frontend
docker compose up -d --force-recreate frontend

# Verificar estado del contenedor
docker compose ps
```

Abrir en el navegador: **`http://localhost:18420`**

Para detener el contenedor local (no afecta al sitio publicado en GitHub Pages):

```bash
docker compose down
```

### Opción 2: Con Angular CLI (Modo Desarrollo)

```bash
cd frontend
npm install
npm start
```

Abrir en el navegador: **`http://localhost:4200`**

---

## Despliegue Automático en GitHub Pages

El archivo `.github/workflows/deploy-gh-pages.yml` compila la aplicación de Angular en cada `push` hacia la rama `main`:

1. Instala dependencias con `npm ci` dentro de `frontend/`.
2. Ejecuta `npx ng build --configuration production --base-href "/cerveceria-colmillo-dorado/"`.
3. Duplica `index.html` como `404.html` para soportar la navegación SPA en rutas internas.
4. Publica el artefacto mediante `actions/deploy-pages@v4`.

### Sincronización de Repositorios Remotos

```bash
git add .
git commit -m "docs: agregar README oficial de Cerveceria Colmillo Dorado v1.0"
git push origin main
git push d4nye1 main
```

---

## Información Comercial y Contacto

- **Marca:** Cervecería Colmillo Dorado
- **Ubicación:** Ciervos Montañistas M.225 L.2243, Lázaro Cárdenas, Tlalnepantla de Baz, Estado de México, México.
- **Horario de atención:** 07:00 – 15:00 hrs
- **Correo electrónico:** `colmillo.dorado.cerveza@gmail.com`
- **WhatsApp Oficial:** +52 55 8245 7051
- **Instagram:** [@colmillo.dorado](https://www.instagram.com/colmillo.dorado?igsh=ZmxvbGEyYnc3cTBv)
- **URL** [CERVECERIA COLMILLO DORADO](https://d4nye1.github.io/cerveceria-colmillo-dorado/)

---

## Aviso Legal

**Prohibida su venta a menores de edad (+18).** El abuso en el consumo de este producto es nocivo para la salud. Evita el exceso.
