import { defineConfig } from 'vite';
export default defineConfig({
 server:{proxy:{'/api':'http://localhost:3000'}},
 build:{rollupOptions:{output:{manualChunks(id){
  // Keep the existing deferred scenes; cache their shared renderer separately.
  const moduleId=id.replaceAll('\\','/');
  if(moduleId.includes('/node_modules/three/'))return moduleId.endsWith('/three.core.js')?'three-core':'three-renderer';
  if(/\/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(moduleId))return 'react-vendor';
 }}}}
});
