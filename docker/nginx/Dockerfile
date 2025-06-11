FROM nginx:latest

# Copy template and entrypoint
COPY nginx.conf.template /etc/nginx/nginx.conf.template
COPY entrypoint.sh /entrypoint.sh

# Make script executable
RUN chmod +x /entrypoint.sh
RUN rm -f /etc/nginx/conf.d/default.conf

# Use the script as the entrypoint
ENTRYPOINT ["/bin/sh", "/entrypoint.sh"]
