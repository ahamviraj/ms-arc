FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY ms_arc_config.py storage.py ms_arc_bot.py ./

ENV PYTHONUNBUFFERED=1
EXPOSE 8080

CMD ["python", "-u", "ms_arc_bot.py"]
