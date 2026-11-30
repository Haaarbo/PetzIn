#!/bin/sh
set -e

# sem vendor (repositório recém-clonado), instala as dependências
if [ ! -f vendor/autoload.php ]; then
    composer install --no-interaction --prefer-dist
fi

# o Apache precisa escrever em tmp e logs
mkdir -p tmp logs
chmod -R a+rwX tmp logs

exec docker-php-entrypoint "$@"
