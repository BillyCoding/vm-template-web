(function () {
  try {
    var check = new XMLHttpRequest();
    check.open('GET', '/{{PROJECT_NAME}}/api/logs/check', false); // síncrono pra executar logo no início
    check.setRequestHeader('Accept', 'application/json');
    check.send(null);

    if (check.status >= 200 && check.status < 300) {
      var res = JSON.parse(check.responseText || '{}');
      if (!res.ok) {
        console.warn(
          '%c[LOGS] ' + res.message + ': ' + (res.error || ''),
          'color:#f59e0b;font-weight:bold;',
        );
      }
    } else {
      console.warn(
        '%c[LOGS] Falha HTTP ao verificar permissões:',
        'color:#f59e0b;font-weight:bold;',
        check.status,
        check.statusText,
      );
    }
  } catch (e) {
    console.error('[LOGS] Erro ao checar permissões:', e);
  }

  try {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/{{PROJECT_NAME}}/api/config', false); // síncrono: garante disponibilidade antes da hidratação
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.send(null);

    var data = {};
    if (xhr.status >= 200 && xhr.status < 300) {
      var res = JSON.parse(xhr.responseText || '{}');
      data = res.data;
    } else {
      if (res?.success === false && res?.error) {
        console.error(
          '%c[CONFIG] Erro do backend:',
          'color:#ef4444;font-weight:bold;',
          res?.error?.code + ' - ' + res?.error?.message,
        );
      } else {
        console.error(
          '%c[CONFIG] Falha HTTP:',
          'color:#ef4444;font-weight:bold;',
          xhr.status,
          xhr.statusText,
        );
      }
    }

    window.__VMIX_CONFIG__ = data;

    if (!data.NEXT_PUBLIC_HIDE_LOGGERS) {
      var keys = Object.keys(data);
      console.groupCollapsed('%c[CONFIG] Variáveis carregadas', 'color:#10b981;font-weight:bold;');
      keys.forEach(function (k) {
        console.log('%c' + k + ' =', 'color:#6b7280;', data[k]);
      });
    }

    console.groupEnd();
  } catch (e) {
    console.error('[CONFIG] Falha ao carregar config:', e);
    window.__VMIX_CONFIG__ = {};
  }
})();
