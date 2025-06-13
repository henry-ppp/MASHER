FROM nginx:latest

# Install dos2unix to handle line endings
RUN apt-get update && apt-get install -y dos2unix

# Copy template and entrypoint
COPY nginx.conf.template /etc/nginx/nginx.conf.template
COPY entrypoint.sh /entrypoint.sh

# Convert line endings and make script executable
RUN dos2unix /entrypoint.sh && \
    chmod +x /entrypoint.sh && \
    rm -f /etc/nginx/conf.d/default.conf

# Use the script as the entrypoint
ENTRYPOINT ["/bin/sh", "/entrypoint.sh"]
