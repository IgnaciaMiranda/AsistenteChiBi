# Chibi — Asistente Emocional
**Autora:** Ignacia Miranda · Ing. en Computación · Universidad de La Serena (ULS)

---

## Descripción
Chibi es un asistente emocional web que corre localmente con **Ollama** (modelo `llama3.2:1b`). Está diseñado para Raspberry Pi pero funciona en cualquier equipo con Ollama instalado.

## Estructura del proyecto
```
chibi/
├── index.html        ← Página principal
├── css/
│   └── style.css     ← Estilos
├── js/
│   ├── data.js       ← Datos estáticos (frases, tips, keywords)
│   └── app.js        ← Lógica de la aplicación
└── README.md
```

## Requisitos
- [Ollama](https://ollama.com/) instalado
- Modelo `llama3.2:1b` descargado

## Instalación rápida

### 1. Instalar Ollama
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

### 2. Descargar el modelo
```bash
ollama pull llama3.2:1b
```

### 3. Iniciar Ollama
**Uso local (desde el mismo equipo):**
```bash
ollama serve
```

**Uso en red (Raspberry Pi o servidor):**
```bash
OLLAMA_ORIGINS="*" OLLAMA_HOST="0.0.0.0:11434" ollama serve
```

### 4. Abrir Chibi
- **Directamente:** Abre `index.html` en el navegador (doble clic).
- **Desde servidor:** Sirve la carpeta con cualquier servidor HTTP y abre `http://IP_DEL_SERVIDOR/`.

```bash
# Ejemplo con Python:
cd chibi
python3 -m http.server 8080
# Luego abre: http://localhost:8080
```

## Funcionalidades
| Función | Descripción |
|---------|-------------|
| Chat | Conversación empática con Chibi vía Ollama |
| Respiración 4-7-8 | Ejercicio de calma profunda |
| Respiración caja | Ejercicio de equilibrio |
| Respiración express | Para ansiedad leve |
| Frase motivacional | Frases de apoyo aleatorias |
| Consejo de apoyo | Tips de Bupa Salud |
| Cuándo ir al psicólogo | Señales y beneficios (Clínica Alemana) |
| Líneas de apoyo | Recursos del Gobierno de Chile |
| Diario emocional | Registro de la sesión (no persiste) |

## Recursos de crisis (Chile)
- **Línea 4141** — Salud Mental y Prevención del Suicidio (Gratuita, 24/7)
- **600 360 7777** — Salud Responde (Opción 2)
- **1455** — Violencia contra la Mujer (SernamEG)
- **1412** — Fono Drogas y Alcohol (SENDA)
- **800 400 035** — Fono Mayor (SENAMA)

## Privacidad
Toda la conversación ocurre **localmente** en tu equipo. No se envía nada a servidores externos. El historial se borra al cerrar el navegador.
