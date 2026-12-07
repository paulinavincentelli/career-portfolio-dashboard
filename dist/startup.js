"use strict";

// Load the application as one ordered unit. A missing final script must never
// leave the HTML shell looking like an empty portfolio.
(()=>{
  const bundle='dashboard.js?v=b948f501d5ad';
  const title=document.getElementById('startup-title');
  const status=document.getElementById('startup-status');
  const panel=title.closest('section');
  let watchdog;
  function failed(message) {
    clearTimeout(watchdog);
    if(!title.isConnected)document.getElementById('main').replaceChildren(panel);
    title.textContent='Dashboard could not start';
    status.textContent=message+' Your saved portfolio has not been changed. Reload the dashboard to try again.';
    status.setAttribute('role','alert');
  }
  watchdog=setTimeout(()=>failed('The local application is taking too long to respond.'),12000);
  window.addEventListener('error',event=>{
    if(!window.careerDashboardReady && event.filename && event.filename.includes('dashboard.js')) {
      failed('An error interrupted application startup.');
    }
  });
  function load(attempt) {
    const script=document.createElement('script');
    script.src=bundle+'&attempt='+attempt;
    script.onload=()=>{
      clearTimeout(watchdog);
      if(!window.careerDashboardReady)failed('The application did not finish starting.');
    };
    script.onerror=()=>{
      script.remove();
      if(attempt<3) {
        status.textContent='Retrying application load ('+attempt+' of 2)…';
        load(attempt+1);
      } else failed('The application files could not be loaded from the local server.');
    };
    document.head.appendChild(script);
  }
  load(1);
})();
