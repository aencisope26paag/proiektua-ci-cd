FROM python:3.12-slim
WORKDIR /app
COPY app/ ./
ENV HOST=0.0.0.0 PORT=8000 PYTHONUNBUFFERED=1
EXPOSE 8000

RUN useradd --create-home appuser
USER appuser

CMD ["python", "server.py"]
