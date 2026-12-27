# Host Ms. Arc 24/7 for Free (No Credit Card Required)

Ms. Arc includes a built-in HTTP healthcheck server (`GET /` and `GET /health`) and **MongoDB Atlas** persistence (`storage.py`) so levels, counting streaks, accepted rules, and pending requests never reset on redeploy.

---

## Step 1: Free Database — MongoDB Atlas (No Card)
1. Sign up free at [mongodb.com/atlas](https://www.mongodb.com/cloud/atlas/register).
2. Create a **Free M0** cluster.
3. Under **Database Access**, create a database user (save the username & password).
4. Under **Network Access**, add `0.0.0.0/0` (Allow Access from Anywhere) so your cloud container can connect.
5. Click **Connect → Drivers** and copy your connection string, e.g.:
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`

---

## Step 2: Free 24/7 Hosting (Pick One)

### Option A: Render.com + UptimeRobot (No Card)
1. Go to [render.com](https://render.com) → sign in with GitHub → **New + → Web Service**.
2. Connect **`ahamviraj/ms-arc`**.
3. Runtime: **Docker** (uses `Dockerfile` automatically), Instance Type: **Free**.
4. Add **Environment Variables**:
   - `DISCORD_BOT_TOKEN` = *(your bot token)*
   - `DISCORD_GUILD_ID` = `1577708205423857845`
   - `GEMINI_API_KEY` = *(your Gemini key)*
   - `MONGO_URI` = *(your MongoDB Atlas URI)*
   - `PORT` = `8080`
5. Deploy! Copy your Render URL (e.g. `https://ms-arc.onrender.com`).
6. Go to [uptimerobot.com](https://uptimerobot.com) (free, no card) → **Add New Monitor** → HTTP(s) → paste `https://ms-arc.onrender.com/health` every **5 minutes** so Render never spins down!

### Option B: Hugging Face Spaces (Docker, No Card)
1. Create a free Space at [huggingface.co/spaces](https://huggingface.co/spaces) → SDK: **Docker**.
2. Push this repo (or connect GitHub) and set `PORT=7860` + `DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID`, `GEMINI_API_KEY`, `MONGO_URI` in **Settings → Variables and secrets**.
