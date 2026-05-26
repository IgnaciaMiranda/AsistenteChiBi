/* ============================================================
   data.js — Contenido estático de Chibi
   ============================================================ */

// ── Crisis keywords ──────────────────────────────────────────
const CRISIS_KEYWORDS = {
  suicidio:     [
    "suicidio","suicidarme","quitarme la vida","no quiero vivir","ya no quiero vivir",
    "mejor muerto","mejor muerta","quiero morir","morirme","hacerme daño",
    "autolesión","autolesionarme","cortarme","pastillas para morir","ya no puedo más",
    "terminar con todo","no tiene sentido vivir","me voy a matar","me quiero matar",
    "quiero desaparecer","no quiero despertar","ojalá no existir",
    "acabar con mi vida","poner fin a mi vida"
  ],
  salud_mental: [
    "depresión","deprimido","deprimida","ansiedad","ataque de pánico","pánico",
    "angustia","no puedo más","estoy muy mal","me siento solo","me siento sola",
    "nadie me entiende","todo me abruma","no tengo fuerzas","estoy agotado",
    "estoy agotada","crisis de ansiedad","crisis nerviosa","colapso emocional",
    "no puedo dormir","me siento vacío","me siento vacía","no siento nada",
    "disociación","me siento perdido","me siento perdida"
  ],
  violencia:    [
    "me golpea","me pega","me amenaza","violencia doméstica","maltrato","me maltrata",
    "abuso","me abusa","me agrede","violencia de género","violencia contra la mujer",
    "víctima de violencia","pareja me lastima","marido me pega","esposo me pega",
    "me insulta constantemente","me controla","tengo miedo de mi pareja",
    "me encierra","abuso sexual"
  ],
  sustancias:   [
    "adicción","adicto","adicta","droga","drogas","alcohol","bebida",
    "no puedo dejar de beber","no puedo dejar de consumir","dependencia",
    "dependiente","sobredosis","recaída","consumo problemático",
    "no puedo parar de tomar","cocaína","pasta base","me drogo","me emborracho solo"
  ],
  adulto_mayor: [
    "soy anciano","soy anciana","adulto mayor","adulta mayor","tercera edad",
    "jubilado","jubilada","pensionado","pensionada","abuelo solo","abuela sola",
    "nadie me visita","vivo solo y soy mayor"
  ],
  duelo:        [
    "perdí a","falleció","murió","se murió","me murió","muerte de","fallecimiento",
    "luto","estoy de duelo","extraño mucho a","no puedo superar la pérdida",
    "ya no está","se fue para siempre","pérdida de un ser querido"
  ],
  psicologo:    [
    "debería ir al psicólogo","necesito un psicólogo","quiero ir al psicólogo",
    "no me siento bien conmigo","me siento inferior","me siento culpable siempre",
    "pensamientos obsesivos","me desborda todo","no controlo mis impulsos",
    "insomnio por estrés","no me siento bien emocionalmente","necesito terapia",
    "quiero hacer terapia","baja autoestima","no me acepto"
  ],
};

// ── Tips de apoyo emocional (Bupa Salud) ────────────────────
const BUPA_TIPS = [
  "Escucha activa: Cuando alguien comparte algo difícil, elimina distracciones, mantén contacto visual y demuestra con tu lenguaje corporal que estás presente. No escuchar con atención puede hacerle sentir que no te importa lo que siente.",
  "Presencia: A veces basta con acompañar en silencio. Un abrazo, tomar la mano de alguien o simplemente sentarse juntos puede tener un efecto calmante y estabilizador en momentos de crisis emocional.",
  "Palabras de aliento: No se trata de cumplidos vacíos, sino de reconocer genuinamente los esfuerzos, fortalezas y logros de la persona. Recuérdale momentos en que superó dificultades anteriores.",
  "Pregunta qué necesita: Antes de dar consejos, pregunta si la persona quiere que la escuches, que le ayudes a resolver algo, o simplemente compañía. Así evitas imponer soluciones que quizás no necesita.",
  "Pide ayuda cuando lo necesites: No hay que tener miedo de decir que no estás bien. Una llamada, un mensaje o ir a ver a un amigo puede ser el primer paso para encontrar el alivio que necesitas.",
  "Busca ayuda profesional si los sentimientos de angustia persisten y afectan tu vida cotidiana. Un psicólogo o psiquiatra puede ayudarte a identificar tus emociones y encontrar formas saludables de manejarlas.",
  "El apoyo emocional reduce el estrés y la ansiedad, fortalece la autoestima y previene los efectos negativos de la depresión. No estás solo/a: contar con alguien que te escuche puede cambiar cómo enfrentas los momentos difíciles.",
];

// ── Señales y beneficios psicología (Clínica Alemana) ────────
const ALEMANA_SEÑALES = [
  "No te sientes bien contigo mismo/a: te sientes inferior, culpable o incapaz con frecuencia. Los problemas de baja autoestima son un motivo fundamental para pedir ayuda.",
  "Te cuesta resolver problemas o tomar decisiones, y aparecen creencias negativas que te limitan: 'no soy capaz', 'no puedo'. Pedir orientación es un paso valiente.",
  "Emociones negativas que desbordan tu vida: pensamientos obsesivos, malestar constante o sentimientos que te abruman. Hablar con un profesional puede marcar una diferencia real.",
  "No puedes regular tu comportamiento: hábitos poco saludables, adicciones, peleas recurrentes o agresividad que no logras controlar.",
  "Psicosomatización: el estrés emocional puede manifestarse en el cuerpo. Jaquecas, colon irritable, bruxismo, dificultades para dormir o cansancio persistente pueden ser señales.",
];

const ALEMANA_BENEFICIOS = [
  "La psicoterapia te ayuda a conocerte mejor, mejorar la autoestima, aprender a poner límites y desarrollar habilidades para resolver conflictos y tomar decisiones.",
  "La terapia mejora tus relaciones: te ayuda a comunicarte mejor, resolver dificultades familiares, establecer vínculos más sanos.",
  "Un psicólogo/a puede ayudarte a entender tus cambios de ánimo, manejar crisis de pánico o angustia, y aliviar síntomas corporales asociados al estrés emocional.",
  "La psicoterapia entrega técnicas para identificar y expresar tus emociones, lidiar con ansiedad, rabia o culpa, y controlar miedos irracionales.",
  "A nivel conductual, la terapia mejora tus hábitos de sueño, alimentación y actividad física, y puede ayudarte a reducir o eliminar el consumo de alcohol u otras sustancias.",
];

// ── Frases motivacionales ────────────────────────────────────
const FRASES = [
  "Cada día es una nueva oportunidad de empezar.",
  "Eres más fuerte de lo que crees.",
  "Está bien no estar bien. Lo importante es no quedarse solo con eso.",
  "Un paso pequeño sigue siendo un paso adelante.",
  "Tu presencia en el mundo importa.",
  "Mereces el mismo amor que das a los demás.",
  "Los momentos difíciles también pasan.",
  "No estás sol@ en esto.",
  "Respira. Este momento también va a pasar.",
  "Florecemos a nuestro propio ritmo.",
  "Confía en el proceso, incluso cuando no entiendas el camino.",
  "A veces descansar también es avanzar.",
  "Tu valor no depende de tu productividad.",
  "Caer no significa fracasar, significa que lo intentaste.",
  "Todavía hay muchas cosas buenas esperándote.",
  "A veces sobrevivir ya es una victoria enorme.",
];

// ── Ejercicios de respiración ────────────────────────────────
const RESPIRACIONES = {
  "4-7-8": {
    nombre: "Respiración 4-7-8 — calma profunda",
    pasos: [
      ["Inhala suavemente por la nariz", 4],
      ["Mantén el aire", 7],
      ["Exhala lento por la boca", 8]
    ],
    rondas: 4
  },
  "caja": {
    nombre: "Respiración en caja — equilibrio",
    pasos: [
      ["Inhala", 4],
      ["Mantén", 4],
      ["Exhala", 4],
      ["Mantén vacío", 4]
    ],
    rondas: 4
  },
  "rapida": {
    nombre: "Respiración express — ansiedad leve",
    pasos: [
      ["Inhala profundo", 3],
      ["Exhala lento", 6]
    ],
    rondas: 5
  },
};
