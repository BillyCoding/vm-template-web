#!/bin/bash
IMAGE_NAME="{{PROJECT_NAME}}"
REGISTRY="127.0.0.1:0000"

# Obtem a versao do package.json dinamicamente usando Node.js
APP_VERSION=$(node -e "console.log(require('./package.json').version)")

case "$1" in
  build)
    echo "[1/2] Iniciando o build nativo do Next.js..."
    npm run build
    if [ $? -ne 0 ]; then
        echo ""
        echo "[ERRO] Ocorreu um problema no build do Next.js. Processo interrompido."
        exit 1
    fi
    echo ""
    echo "[2/2] Gerando as imagens Docker locais..."
    echo "Criando tag: $IMAGE_NAME:latest"
    docker build -t $IMAGE_NAME:latest .
    echo ""
    echo "Criando tag: $IMAGE_NAME:$APP_VERSION"
    docker tag $IMAGE_NAME:latest $IMAGE_NAME:$APP_VERSION
    echo ""
    echo "Imagem gerada com sucesso localmente (tags: latest e $APP_VERSION)!"
    echo ""
    echo "Limpando imagens antigas/orfas para liberar espaco..."
    docker image prune -f
    ;;
  try)
    # Valida se a variavel VMIX_HOME esta configurada no sistema
    if [ -z "$VMIX_HOME" ]; then
        echo ""
        echo "[ERRO] A variavel de ambiente VMIX_HOME nao esta definida no sistema."
        echo "Por favor, defina-a (ex: export VMIX_HOME=/etc/visualmix) antes de prosseguir."
        exit 1
    fi
    
    # Verifica se o arquivo de configuracao existe localmente no computador
    if [ ! -f "$VMIX_HOME/config/{{PROJECT_NAME}}.conf" ]; then
        echo ""
        echo "[ERRO] Arquivo de configuracao local nao encontrado em:"
        echo "$VMIX_HOME/config/{{PROJECT_NAME}}.conf"
        echo ""
        echo "Por favor, crie o arquivo de configuracao antes de iniciar o container."
        exit 1
    fi
    
    echo "Iniciando container de teste em http://localhost:5000..."
    echo "Usando arquivo de configuracao: $VMIX_HOME/config/{{PROJECT_NAME}}.conf"
    echo "Pressione Ctrl+C no terminal para encerrar o teste."
    echo ""
    docker run -it --rm -p 5000:5000 -v "$VMIX_HOME/config/{{PROJECT_NAME}}.conf:/app/vmix-home/config/{{PROJECT_NAME}}.conf" -e VMIX_HOME=/app/vmix-home --name teste-template $IMAGE_NAME:latest
    ;;
  push)
    echo "Tagueando as imagens para o Registry privado ($REGISTRY)..."
    docker tag $IMAGE_NAME:latest $REGISTRY/$IMAGE_NAME:latest
    docker tag $IMAGE_NAME:$APP_VERSION $REGISTRY/$IMAGE_NAME:$APP_VERSION
    echo ""
    echo "Enviando a imagem para o Registry privado..."
    echo ""
    echo "Enviando tag: $REGISTRY/$IMAGE_NAME:$APP_VERSION"
    docker push $REGISTRY/$IMAGE_NAME:$APP_VERSION
    echo ""
    echo "Enviando tag: $REGISTRY/$IMAGE_NAME:latest"
    docker push $REGISTRY/$IMAGE_NAME:latest
    echo ""
    echo "Upload concluido com sucesso para a versao $APP_VERSION e latest!"
    ;;
  pull)
    echo "Buscando as imagens no Registry privado ($REGISTRY)..."
    docker pull $REGISTRY/$IMAGE_NAME:latest
    docker pull $REGISTRY/$IMAGE_NAME:$APP_VERSION
    echo ""
    echo "Criando alias local simplificado..."
    docker tag $REGISTRY/$IMAGE_NAME:latest $IMAGE_NAME:latest
    docker tag $REGISTRY/$IMAGE_NAME:$APP_VERSION $IMAGE_NAME:$APP_VERSION
    echo ""
    echo "Imagens baixadas e tags locais criadas com sucesso!"
    ;;
  *)
    echo "Uso: ./docker-manage.sh [build | try | push | pull]"
    exit 1
    ;;
esac
