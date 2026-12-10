# FORMA — интерактивный мебельный шоурум

Демонстрационная витрина кресла с интерактивным 3D-просмотром на React, TypeScript, Vite и Three.js.

## Запуск

```bash
npm install
npm run dev
```

## 3D-модель

`public/models/chair.obj` — бесплатная модель Chair от Embossify, лицензия CC0 (общественное достояние): https://www.embossify.com/models/chair

Модель загружается локально через `OBJLoader`. Исходник не содержит MTL-файла, поэтому материал дерева назначается в сцене. Вращение и приближение управляются мышью или касанием через `OrbitControls`.
