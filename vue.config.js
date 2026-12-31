const { defineConfig } = require('@vue/cli-service')
const fetch = require("node-fetch")
const bodyParser = require('body-parser')

const PRODUCT_SERVICE_URL = (process.env.VUE_APP_PRODUCT_SERVICE_URL || "http://172.19.0.2:3002/")
const ORDER_SERVICE_URL = (process.env.VUE_APP_ORDER_SERVICE_URL || "http://172.19.0.5:3000/")

module.exports = defineConfig({
  transpileDependencies: true,
  chainWebpack(config) {
    // Webpack's HTML plugin cannot require the ESM-only minifier.
    config.plugin('html').tap(options => {
      options[0].minify = false
      return options
    })
  },
  devServer: {
    port: 8080,
    host: '0.0.0.0',
    allowedHosts: 'all',
    client: false,
    webSocketServer: false,    
    setupMiddlewares: (middlewares, devServer) => {
      
      if (!devServer) {
        throw new Error('webpack-dev-server is not defined');
      }

      devServer.app.use(bodyParser.json())

      // Health check
      devServer.app.get('/health', (_, res) => {
        const version = process.env.APP_VERSION || '0.1.0'
        res.send({ status: 'ok', version: version})
      })
      
      devServer.app.get('/products', (_, res) => {
        fetch(`${PRODUCT_SERVICE_URL}`)
          .then(response => response.json())
          .then(products => {
            res.send(products)
          })
          .catch(error => {
            console.log(error)
          })
      });

      devServer.app.post('/order', (req, res) => {
        fetch(`${ORDER_SERVICE_URL}`, {
          method: 'POST',
          body: JSON.stringify(req.body),
          headers: { 'Content-Type': 'application/json', ...(req.headers['idempotency-key'] && { 'Idempotency-Key': req.headers['idempotency-key'] }) }
        })
          .then(async response => res.status(response.status).type('json').send(await response.text()))
          .catch(error => {
            console.log(error)
            res.sendStatus(500)
          })
      })

      return middlewares;
    }

  }
})
