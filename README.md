# LoL Tooltip Inspector

[![CI](https://github.com/aencisope26paag/proiektua-ci-cd/actions/workflows/ci.yml/badge.svg)](https://github.com/aencisope26paag/proiektua-ci-cd/actions)

- [Proiektuaren enuntziatua (euskaraz)](#proiektuaren-enuntziatua-euskaraz)
- [Resto de detalles (castellano)](#resto-de-detalles-castellano)

---

# Proiektuaren enuntziatua (euskaraz)

## 1. Aplikazioaren proposamena

**LoL Tooltip Inspector** web aplikazio bat da, League of Legends-eko edozein txapeldunen gaitasunak modu argi eta bisualean kontsultatzeko.

**Helburua.** Jokoaren tooltip-ak irakurtzeko zailak dira, testua, zifrak eta eskalatzeak nahasten baitituzte. Aplikazioak informazioa antolatzen du eta eskalatzeak (AD, AP, bizitza, armadura...) kolore eta ikonoen bidez nabarmentzen ditu.

**Funtzionalitate nagusiak.**

- Txapeldunen bilaketa.
- Hizkuntza aukeratzea (gaztelania eta ingelesa).
- Joko-bertsioaren (patch) bistaratzea.
- Gaitasun bakoitzaren datuak: deskribapena, hozte-denbora, kostua eta mailaka balioak.
- Datu-iturri nagusiak huts egiten badu, ordezko iturri bat (Meraki) erabiltzen da.

**Teknologiak.**

- **Backend-a:** Python 3 (`http.server`), REST API eta cachea. Kanpoko menpekotasunik gabe.
- **Frontend-a:** HTML, CSS eta JavaScript, frameworkik gabe.
- **Datuak:** CommunityDragon eta Meraki API publikoak.
- **Probak:** pytest (Python) eta Node test runner (JavaScript).
- **Kodearen kudeaketa:** Git eta GitHub, adar eta Pull Request-ekin.
- **CI/CD:** GitHub Actions, Docker eta Docker Hub.

## 2. Proba automatizatuak

Beharrezkoak diren probak bakarrik daude, aplikazioaren oinarrizko portaera babesteko:

- **Python (pytest):** 13 proba (17 kasu). Zenbakien kalkulua eta mailaka interpolazioa, testuaren bihurketa, txapeldun osoaren eraikuntza, API-aren bideak eta erroreak, cachea, Meraki-rako ordezkoa eta sare-hutsegiteen berrabiarazpena.
- **JavaScript (Node):** 4 proba (`classifyStat`, `formatValues`, `renderRich` eta `highlightDescription`).

## 3. GitHub: adarrak eta Pull Request-ak

- `main` adar egonkorra da eta babestuta dago: ez da zuzenean `push` egiten, Pull Request bidez bakarrik.
- Aldaketa bakoitzak bere adarra du: `feature/<izena>`.
- Fluxua: adarra sortu → commit-ak → `push` → Pull Request `main`-era → CI berdean → merge.

## 4. CI/CD pipeline-a

1. **Probak automatikoki.** `.github/workflows/ci.yml` workflow-ak bi lan ditu: **Tests Python** eta **Tests JavaScript**. `push` guztietan eta `main`-erako Pull Request guztietan exekutatzen dira.
2. **Integrazioa blokeatu.** `main` adarrean bi *check* horiek derrigorrezkoak dira: probek huts egiten badute, Pull Request-a ezin da bateratu.
3. **Docker irudia.** `Dockerfile`-ak aplikazioa irudi arin batean paketatzen du (`python:3.12-slim`, erabiltzaile ez-root bat eta 8000 portua).
4. **Docker Hub eta urruneko zerbitzaria.** `main` adarrean probak gainditu ondoren, pipeline-ak irudia eraiki, Docker Hub-era igo eta zerbitzari batean zabaldu beharko du.

## 5. Egoera

| Eskakizuna | Egoera |
| --- | --- |
| Enuntziatua eta aplikazioa | Eginda |
| Proba automatizatuak | Eginda |
| GitHub adarrak eta Pull Request-ak | Eginda |
| Probak `push` eta merge bakoitzean (CI) | Eginda |
| Integrazioa blokeatu probek huts egiten badute | `main` adarraren babesa konfiguratuta behar da |
| Docker irudia (`Dockerfile`) | Eginda, tokiko proban funtzionatzen du |
| Docker Hub-era automatikoki igo | Egiteke |
| Urruneko zerbitzarian zabaldu | Egiteke |

---

# Resto de detalles (castellano)

## Ejecutar en local

Requisitos: Python 3.9 o superior (el CI y Docker usan 3.12). La aplicación no tiene dependencias de ejecución, por lo que no hay `requirements.txt`.

```bash
python app/server.py
```

Abre http://localhost:8000.

Variables de entorno opcionales:

| Variable | Por defecto | Para qué sirve |
| --- | --- | --- |
| `HOST` | `localhost` | Dirección en la que escucha. En Docker se usa `0.0.0.0`. |
| `PORT` | `8000` | Puerto del servidor. |
| `LOL_INSECURE` | (sin definir) | Con valor `1` desactiva la verificación SSL. Solo para depurar redes con certificados propios. |

## API

| Ruta | Qué devuelve |
| --- | --- |
| `/api/list?lang=es` o `en` | Lista de campeones. |
| `/api/version` | Parche actual del juego. |
| `/api/icons` | Iconos disponibles en `./icons`. |
| `/api/champion/<alias>_<id>?lang=es` o `en` | Habilidades del campeón, con respaldo en Meraki si fallan los datos del juego. |

Las respuestas se cachean en memoria.

## Estructura del proyecto

Todo lo que forma la aplicación vive en `app/`. En la raíz queda lo que rodea al proyecto: configuración, Docker, CI y documentación.

```
.
├── app/                      # la aplicación
│   ├── server.py             # backend: API y archivos estáticos
│   ├── gamedata.py           # cálculo y formato de los datos de habilidades
│   ├── index.html            # interfaz
│   ├── app.js                # lógica del frontend
│   ├── style.css
│   └── icons/                # iconos de estadísticas
├── tests/
│   ├── conftest.py           # utilidades compartidas de pytest
│   ├── test_gamedata.py
│   ├── test_server.py
│   ├── test_frontend.py
│   └── js/app.test.js        # tests de Node
├── .github/workflows/ci.yml  # pipeline de CI
├── Dockerfile
├── .dockerignore
├── .gitignore
├── .gitattributes
├── pytest.ini
├── requirements-dev.txt      # pytest (la app no tiene dependencias de ejecución)
└── README.md
```

## Tests

```bash
pip install -r requirements-dev.txt
python -m pytest -q
node --test "tests/js/*.test.js"
```

Las comillas del segundo comando son necesarias en Node 22. Los tests de Python no usan internet: simulan las respuestas de CommunityDragon y Meraki. Node no hace falta en local si no se quiere: el CI ejecuta esos tests por su cuenta.

## Flujo de trabajo con Git

- `main`: rama estable y protegida. No se hace push directo; solo se integra mediante Pull Request con los checks **Tests Python** y **Tests JavaScript** en verde.
- `feature/<nombre>`: una rama por cada cambio.
- Commits en imperativo y cortos: `Añadir Dockerfile`.

## Integración continua

El workflow `.github/workflows/ci.yml` se ejecuta en cada push y en cada Pull Request hacia `main`, con dos trabajos independientes:

- **Tests Python:** Python 3.12, instala `requirements-dev.txt` y lanza `pytest`.
- **Tests JavaScript:** Node 22 y `node --test`.

## Docker

```bash
docker build -t lol-tooltip-inspector .
docker run --rm -p 8000:8000 lol-tooltip-inspector
```

Abre http://localhost:8000. Si el puerto 8000 está ocupado, cambia solo la parte izquierda, por ejemplo `-p 8080:8000`.

Detalles de la imagen:

- Base `python:3.12-slim`, sin dependencias que instalar.
- Solo copia la carpeta `app/` (`COPY app/ ./`); `.dockerignore` deja fuera `.git`, `.github`, `tests` y las cachés de Python.
- Define `HOST=0.0.0.0` y `PORT=8000`, y se ejecuta con un usuario sin privilegios (`appuser`).
- El contenedor necesita acceso a internet para consultar CommunityDragon y Meraki.

## Pendiente

- Publicar la imagen en Docker Hub desde el pipeline, una vez superados los tests en `main`.
- Desplegarla en un servidor remoto de forma automática.
