#!/bin/sh
echo "👉 Running entrypoint..."

echo "FRONTEND_PORT=$FRONTEND_PORT"
echo "BACKEND_PORT=$BACKEND_PORT"

rm -f /etc/nginx/conf.d/default.conf
envsubst "${FRONTEND_PORT} ${BACKEND_PORT}" < /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf

cat /etc/nginx/nginx.conf  # Optional: print for debugging
exec nginx -g 'daemon off;'
