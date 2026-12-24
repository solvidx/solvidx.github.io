# solvidx.com

Web de **Solvidx**, un estudio de software que hace webs, tiendas online, aplicaciones a medida y automatizaciones para negocios. Este documento recoge todo lo que se ha hecho hasta ahora, cómo está montada la web y qué queda pendiente, para que cualquiera pueda seguir trabajando en ella.

> Este repositorio es **público**. No subas aquí contraseñas, tokens, datos personales ni nada privado.

---

## 1. Cómo está montada

- **Web estática**: HTML, CSS y JavaScript sin frameworks ni build. Se edita el archivo y se sube.
- **Alojamiento**: GitHub Pages, desde la rama `main` de este repo (`solvidx/solvidx.github.io`).
- **Dominio**: `solvidx.com`, comprado en GoDaddy. El archivo `CNAME` lo conecta con GitHub Pages. En GitHub → Settings → Pages está activado **Enforce HTTPS**.
- **DNS en GoDaddy** (no tocar los registros que ya existen):
  - `A @` → 185.199.108.153 / 109.153 / 110.153 / 111.153 (GitHub Pages)
  - `CNAME www` → solvidx.github.io
  - `TXT @` → `google-site-verification=…` (verificación de Google Search Console; **no borrar**, o Google deja de reconocer el dominio)
  - Los registros MX y demás del correo son de Zoho Mail.
- **Subdominios de proyectos** que también cuelgan de este dominio (cada uno con su propio repo):
  - `emecafe.solvidx.com` → repo `solvidx/emecafeX`
  - `ememercado.solvidx.com` → repo `solvidx/ememercadoX`
  - `emetienda.solvidx.com` → repo `solvidx/emetiendaX` (tienda con panel en `/panel`)

### Cómo publicar un cambio

1. Editar los archivos.
2. Hacer commit y push a `main` (por ejemplo con GitHub Desktop).
3. Esperar 1–2 minutos a que GitHub Pages lo publique.
4. Al cambiar CSS o JS, **subir el número de versión** en los enlaces del HTML (`site.css?v=12` → `?v=13`, igual con `site.js`) en `index.html`, `en/index.html`, `privacidad.html` y `404.html`. Si no, los navegadores siguen mostrando la versión vieja guardada.

---

## 2. Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Portada en español (la principal). |
| `en/index.html` | La misma página en inglés. Si cambias un texto en español, cámbialo también aquí. |
| `privacidad.html` | Página de privacidad (enlazada en el pie). |
| `404.html` | Página propia para enlaces rotos. |
| `assets/site.css` | Todos los estilos. |
| `assets/site.js` | Animaciones, menú móvil, calculadora y formulario de contacto. Detecta inglés con `<html lang="en">`. |
| `assets/fonts/dmsans.woff` | Tipografía DM Sans, alojada aquí (no se usa Google Fonts para que cargue rápido en Cuba). |
| `assets/img/` | Capturas de los proyectos (`*-pc.jpg`, `*-movil.jpg`), `mercado-foto.jpg` y `og.jpg` (imagen al compartir el enlace en WhatsApp o redes, 1200×630). |
| `favicon.svg` | Icono de la pestaña. |
| `sitemap.xml`, `robots.txt` | Para Google. |
| `assets/styles.css`, `assets/main.js` | **Restos del diseño anterior, ya no se usan.** Se pueden borrar. |

### Secciones de la portada (`index.html`)

En orden: portada (`.hero`), franja de sectores (`.sectores`), enfoque (`.enfoque`), servicios (`#servicios`), proyectos con desplazamiento horizontal (`#proyectos`), calculadora de horas ahorradas (`#ahorro`), proceso en 4 pasos (`#proceso`), contacto (`#contacto`) y pie.

### Formulario de contacto

No envía nada a ningún servidor. Al pulsar el botón, abre WhatsApp (o el correo) con el mensaje ya escrito, y es el visitante quien lo envía. La configuración está en el bloque `<script type="application/json" data-contact-data>` dentro del formulario: número de WhatsApp, correo y textos.

---

## 3. Identidad

- **Nombre**: Solvidx. El logo es la palabra "solvid" + una **x en forma de destello de 4 puntas** (la x es la estrella girada 45°).
- **Colores actuales en la web**:
  - Fondo `#161316`
  - Superficies `#2C2324`
  - Naranja `#FF6D29`
  - Crema `#EFECE3`
  - Texto `#FFFFFF`
- **Tipografía**: DM Sans.
- **Logo en archivos**: versiones sobre fondo oscuro, crema y naranja, el icono, y una foto de perfil para Instagram/WhatsApp (la x brillando sobre negro). Los tiene Carlos; si los necesitas, pídeselos.

---

## 4. Contacto que aparece en la web

- WhatsApp: +53 5563 6334 → `https://wa.me/5355636334`
- Instagram: @solvidx
- Correo: contacto@solvidx.com (Zoho Mail)

---

## 5. Reglas que pidió el dueño (respetarlas)

- **No poner precios** en la web. El precio se habla con cada cliente.
- **No poner nombres ni caras** de quien está detrás, ni sección "Quiénes somos". Se vende con proyectos reales y compromisos.
- **No inventar testimonios, clientes ni cifras.** Solo proyectos y datos reales.
- **Fotos reales**, nada que parezca hecho por IA ni de banco de imágenes genérico.
- **Ligera y rápida**: muchos visitantes entran desde Cuba con conexión lenta.
- **Pensada primero para el móvil.**
- **Evitar repeticiones**: no mostrar lo mismo dos veces ni secciones que digan lo mismo.
- Las webs de EME (café, mercado, tienda) llevan `noindex` hasta que los negocios las aprueben.

---

## 6. Historial de lo que se ha hecho

1. **Proyectos EME**: se crearon y publicaron EME Café, EME Mercado y EME Tienda (catálogo en CUP/USD, carrito, pedido por WhatsApp, recogida o domicilio y un panel para editar productos). El café enlaza al mercado y el mercado a la tienda.
2. **Primer rediseño de solvidx.com** (fondo claro y azul marino). Al dueño no le gustó.
3. **Contacto**: se añadieron WhatsApp, Instagram y el botón flotante de WhatsApp. El correo antiguo `solvidx.studio@solvidx.com` **no existía en Zoho**, así que los mensajes enviados a él se perdían. Se creó `contacto@solvidx.com` en Zoho y se cambió en la web.
4. **Rediseño actual** (oscuro y naranja, inspirado en referencias de agencias que trajo el dueño):
   - versión en inglés en `/en/`, página de privacidad y 404 propia;
   - imagen para compartir y datos estructurados para Google;
   - tipografía alojada en la propia web.
5. **Cambios pedidos tras verlo**:
   - quitar los móviles de la portada (repetían lo de proyectos) y poner la x grande brillando;
   - quitar las preguntas frecuentes;
   - quitar la foto de EME Café.
6. **Error en iPhone**: Safari mostraba "Ocurrió un problema varias veces". Lo causaban efectos gráficos pesados: sombras difuminadas animadas, efecto de vidrio (`backdrop-filter`) y filtros. Se quitaron.
   > **No volver a usar** `backdrop-filter`, `filter: drop-shadow` animado ni filtros sobre imágenes grandes.
7. **Google**: el dominio no salía en Google porque nunca se había registrado. Se verificó en **Google Search Console** (propiedad de dominio `solvidx.com`, con la cuenta de Google del dueño), se envió `sitemap.xml` y se pidió la indexación de la portada. Puede tardar de días a un par de semanas en aparecer.

---

## 7. Pendiente

- [ ] **Nuevo diseño.** Al dueño todavía no le convence: lo ve "plantilla", con cosas de más y colores que no le terminan de gustar. Quiere una identidad propia que lo diferencie de todos. Se le enseñaron 4 portadas de muestra y **falta que elija una**:
  - **A**: blanco y negro con letras enormes;
  - **B**: todo naranja;
  - **C**: negro con el logo gigante;
  - **D**: crema y verde petróleo.

  La idea es rehacer la web **más corta**: portada, servicios, proyectos y contacto. Se propuso quitar la franja de sectores, el bloque "Construimos webs que venden" y la calculadora.
- [ ] **Analítica de visitas**: propuesta GoatCounter (gratis y sin cookies). Hace falta que el dueño cree la cuenta.
- [ ] **Quitar archivos viejos**: borrar `assets/styles.css` y `assets/main.js`.
- [ ] **Proyecto `solvidx/solvidx`** (privado): era el generador de la web anterior y está desactualizado. Decidir si se borra o se sustituye por el código actual.
- [ ] **Seguridad del correo**: activar la verificación en dos pasos en Zoho.
- [ ] **Instagram**: cambiar la foto de perfil de Instagram y WhatsApp por la x nueva y poner solvidx.com en la bio (ayuda a salir en Google).
- [ ] **Más fotos reales** de trabajo (sin caras: manos, portátil, mesa) para la web y las redes.
