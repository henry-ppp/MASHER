#!/bin/sh
envsubst '$FRONTEND_PORT $BACKEND_PORT' < /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf
exec nginx -g 'daemon off;'
