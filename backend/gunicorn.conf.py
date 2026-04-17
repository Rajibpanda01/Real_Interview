"""Gunicorn settings for platform deployments."""

import os


bind = f"0.0.0.0:{os.getenv('PORT', os.getenv('FLASK_PORT', '5000'))}"

# Keep a single worker by default because the demo app stores data in memory.
# Multiple workers would not share interview state unless a real database/message
# queue is added later.
workers = int(os.getenv("WEB_CONCURRENCY", "1"))
threads = int(os.getenv("GUNICORN_THREADS", "8"))
worker_class = os.getenv("GUNICORN_WORKER_CLASS", "gthread")
timeout = int(os.getenv("GUNICORN_TIMEOUT", "120"))
graceful_timeout = int(os.getenv("GUNICORN_GRACEFUL_TIMEOUT", "30"))
keepalive = int(os.getenv("GUNICORN_KEEPALIVE", "5"))
accesslog = "-"
errorlog = "-"
loglevel = os.getenv("GUNICORN_LOG_LEVEL", "info")
