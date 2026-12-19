const fs=require('node:fs');
const pkg=require('./package.json');
const deps=Object.fromEntries(Object.entries(pkg.dependencies).filter(([key])=>!key.startsWith('@angular/')));
fs.mkdirSync('deploy',{recursive:true});
fs.cpSync('dist','deploy/dist',{recursive:true});
fs.copyFileSync('app.yaml','deploy/app.yaml');
fs.writeFileSync('deploy/package.json',JSON.stringify({name:pkg.name,version:pkg.version,private:true,scripts:{start:pkg.scripts.start},dependencies:deps},null,2));
