FROM postgis/postgis:16-3.4

# Install build dependencies for pgvector
RUN apt-get update && apt-get install -y \
    postgresql-server-dev-16 \
    git \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Clone and install pgvector
RUN cd /tmp && \
    git clone --branch v0.5.1 https://github.com/pgvector/pgvector.git && \
    cd pgvector && \
    make && \
    make install

# Clean up
RUN apt-get remove -y postgresql-server-dev-16 git build-essential && \
    apt-get autoremove -y
