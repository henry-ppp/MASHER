#!/bin/sh
set -e

echo "👉 Running entrypoint..."
echo "HOST_PORT=$HOST_PORT"

# Remove default config
rm -f /etc/nginx/conf.d/default.conf

# Substitute environment variables and create nginx.conf
envsubst '${HOST_PORT}' < /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf

# Print the final config for debugging
echo "👉 Final nginx configuration:"
cat /etc/nginx/nginx.conf

# Start nginx
exec nginx -g 'daemon off;'
