---
theme: default
title: Read Flow
info: Sistema de gestión de lectura para tu Kindle
colorSchema: light
favicon: /favicon.svg
transition: fade
fonts:
  sans: Figtree
  serif: Bricolage Grotesque
  mono: JetBrains Mono
  weights: '400,500,600,700'
layout: center
class: text-center
---

<div class="flex flex-col items-center">
  <div class="spines mb-8">
    <span style="height:86px;background:#9686DC"></span>
    <span style="height:104px;background:#6FA3D8"></span>
    <span style="height:76px;background:#4FAE82"></span>
    <span style="height:96px;background:#D9B13E"></span>
    <span style="height:112px;background:#E79673"></span>
    <span style="height:82px;background:#C48BA1"></span>
  </div>
  <div class="kicker mb-3">AWS · Serverless · Kindle</div>
  <h1 class="!text-6xl !mb-4">Read Flow</h1>
  <p class="text-xl muted">Sistema de gestión de lectura para tu Kindle</p>
</div>

---

# Agenda

<Agenda />

---

<div class="kicker">01 · Problema</div>

# Los sistemas son buenos…<br><span style="color:var(--toread-ink)">si no te roban tiempo</span>

<div class="grid grid-cols-7 gap-2 mt-8">
  <div v-for="(s, i) in ['Lista en Notion','Conseguir el EPUB','Guardar en Drive','Link a Notion','Metadata a mano','Correo al Kindle','Marcar terminado']" :key="s" class="card !p-3 flex flex-col gap-3 text-sm" v-click="i + 1">
    <span class="num">{{ i + 1 }}</span>
    <span class="font-medium leading-tight">{{ s }}</span>
  </div>
</div>

<div class="mt-8 flex gap-3" v-click="8">
  <span class="pill s-onhold">7 pasos manuales por libro</span>
  <span class="pill s-toread">EPUB propio, no licencia de Amazon</span>
</div>

<!--
Este año quería enfocarme más en la lectura.
Compro los e-books fuera de Amazon: con Amazon no eres dueño, solo compras una licencia.
Recorrer los 7 pasos. Todo eso se puede automatizar: el EPUB ya trae la metadata (cover, autor), el correo se envía por API, Notion tiene API.
-->

---

<div class="kicker">02 · Solución</div>

# De un flujo en n8n a una app

<div class="grid grid-cols-2 gap-6 mt-6">
  <div class="card">
    <span class="pill s-finished">v1</span>
    <h2 class="text-xl font-bold mt-3 mb-2">Flujo en n8n</h2>
    <p class="text-sm">Primera versión. Read Flow ya la reemplazó.</p>
  </div>
  <div class="card" style="border-color:var(--brand)">
    <span class="pill s-reading">v2</span>
    <h2 class="text-xl font-bold mt-3 mb-2">Read Flow</h2>
    <p class="text-sm">Subes el EPUB y listo.</p>
  </div>
</div>

<div class="flex items-center gap-3 mt-10 justify-center">
  <span class="node">Subir EPUB</span><span class="arrow">→</span>
  <span class="node">Metadata automática</span><span class="arrow">→</span>
  <span class="node">Envío al Kindle</span><span class="arrow">→</span>
  <span class="node">Estado de lectura</span>
</div>

<!--
Busqué alternativas para no hacer pasos tan manuales. Primera versión en n8n; la usé hasta terminar Read Flow, migré y lo apagué.
Read Flow: lo mismo, como producto propio en AWS.
-->

---
layout: center
class: text-center
---

<div class="kicker mb-3">03 · Demo</div>

<h1 class="!text-5xl">Sobre la brevedad de la vida</h1>
<p class="text-xl muted -mt-2">Séneca</p>

<div class="flex justify-center gap-2 mt-6">
  <span class="pill s-toread">Por leer</span>
  <span class="pill s-upnext">Siguiente</span>
  <span class="pill s-reading">Leyendo</span>
  <span class="pill s-onhold">En pausa</span>
  <span class="pill s-finished">Terminado</span>
  <span class="pill s-dropped">Abandonado</span>
</div>

<!--
Demo en vivo: subir el EPUB desde Downloads, ver metadata y cover, enviar al Kindle, cambiar estado.
-->

---
layout: center
class: text-center
---

<div class="kicker mb-3">04 · Arquitectura</div>

<h1 class="!text-5xl">Presentación de arquitectura</h1>
<p class="text-xl muted -mt-2">Serverless en AWS</p>

<!--
Abrir docs/architecture.drawio: página "Arquitectura" para el flujo completo y página "DynamoDB" para el modelo de datos.
Todo desplegado con CDK, un stack por dominio. Deploy continuo con GitHub Actions.
-->

---
layout: center
class: text-center
---

<div class="kicker mb-4">04 · Arquitectura · Costos</div>

<div class="display text-8xl font-bold" style="color:var(--toread-ink)">~$0,86</div>
<p class="text-xl muted mt-2">USD al mes</p>

<div class="flex justify-center gap-3 mt-8">
  <span class="pill s-toread">Route 53 · $0,50</span>
  <span class="pill s-upnext">Amplify · $0,33</span>
  <span class="pill s-reading">S3 · $0,02</span>
  <span class="pill s-onhold">Resto · ≈ $0</span>
</div>

<!-- Estimado: 1 usuario, 10 EPUB al mes. Detalle en contenido/costos.md. -->

---

<div class="kicker">05 · Aprendizajes</div>

# Lo que aprendí

<div class="grid grid-cols-3 gap-4 mt-6">
  <div class="card">
    <span class="num">1</span>
    <h2 class="text-lg font-bold mt-3 mb-1">Serverless</h2>
    <p class="text-sm">Toda la infra detrás. Me voló la cabeza.</p>
  </div>
  <div class="card">
    <span class="num">2</span>
    <h2 class="text-lg font-bold mt-3 mb-1">Servicios nuevos</h2>
    <p class="text-sm">Amplify, Cognito, colas, SES.</p>
  </div>
  <div class="card">
    <span class="num">3</span>
    <h2 class="text-lg font-bold mt-3 mb-1">Desarrollar con IA</h2>
    <p class="text-sm">Hace bien el trabajo, pero hay que revisarlo.</p>
  </div>
</div>

<!--
Charlas de la comunidad: una compartida aquí y la de Marcia con Kiro.
-->

---

<div class="kicker">05 · Hacia dónde va</div>

# Próximos pasos

<div class="flex flex-col gap-3 mt-6">
  <div class="card flex items-center gap-4">
    <span class="pill s-upnext">Siguiente</span>
    <span class="font-medium">Highlights del Kindle → segundo cerebro</span>
  </div>
</div>

---
layout: center
---

<div class="kicker mb-4">Conclusión</div>

<div class="flex flex-col gap-5 max-w-3xl">
  <div class="flex gap-4 items-start">
    <span class="num">1</span>
    <div class="display text-3xl font-bold leading-tight">Crear un producto hoy no es tan difícil.<br><span style="color:var(--toread-ink)">Con IA, pero con cabeza.</span></div>
  </div>
  <div class="flex gap-4 items-start">
    <span class="num">2</span>
    <div class="display text-3xl font-bold leading-tight">No le tengas miedo a AWS.<br><span style="color:var(--toread-ink)">Práctica, docs y comunidad.</span></div>
  </div>
</div>

<!--
Primero hay que entender muy bien las cosas.
Yo también le tenía mucho miedo a AWS. Es práctica y leer sobre los recursos; comunidades como esta ayudan mucho.
-->

---
layout: center
class: text-center
---

<div class="kicker mb-4">06 · Preguntas</div>

<h1 class="!text-6xl">¿Preguntas?</h1>

<div class="card inline-flex items-center gap-4 mt-6 !px-6 text-left">
  <div class="num !w-12 !h-12 !text-lg">AG</div>
  <div>
    <div class="display text-xl font-bold">Alexander Granados</div>
    <div class="text-sm muted">Desarrollador de software · 6 años</div>
  </div>
</div>
