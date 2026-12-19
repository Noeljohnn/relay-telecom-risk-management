process.env.RELAY_MODE='cli';
require('./dist/backend/store').init().then(()=>console.log('Seed complete')).catch(e=>{console.error(e.message);process.exitCode=1});
