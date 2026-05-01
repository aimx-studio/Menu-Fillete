/* ── TOGGLE CATEGORÍA ── */
  function toggleCat(id) {
    const block = document.getElementById(id);
    const wrap = document.getElementById('wrap-' + id);
    if (!block || !wrap) return;
    const open = block.classList.contains('active');
    block.classList.toggle('active', !open);
    wrap.style.display = open ? 'none' : 'block';
  }

  /* ── TOGGLE CANTIDAD ── */
  function toggleQty(checkbox) {
    const item = checkbox.closest('.item');
    if (!item) return;
    const qty = item.querySelector('.cantidad');
    if (!qty) return;
    if (checkbox.checked) {
      qty.disabled = false;
      if (Number(qty.value) === 0) qty.value = 1;
      item.classList.add('sel');
    } else {
      qty.value = 0;
      qty.disabled = true;
      item.classList.remove('sel');
    }
    calcularTotal();
  }

  /* ── TOGGLE DESCRIPCIÓN ── */
  function toggleDesc(checkbox) {
    const item = checkbox.closest('.item');
    if (!item) return;
    const desc = item.querySelector('.item-desc');
    if (!desc) return;
    desc.style.display = checkbox.checked ? 'block' : 'none';
  }

  /* ── CALCULAR TOTAL ── */
  function calcularTotal() {
    let subtotal = 0;
    document.querySelectorAll('.check-plato').forEach(cb => {
      if (!cb.checked) return;
      const item = cb.closest('.item');
      if (!item) return;
      const qty = Number(item.querySelector('.cantidad')?.value) || 0;
      if (qty <= 0) return;
      let precio = 0;
      const tamano = item.querySelector('.tamano');
      if (tamano) precio = Number(tamano.value);
      const sabor = item.querySelector('.sabor');
      if (!precio && sabor) precio = Number(sabor.value);
      if (!precio && cb.dataset.precio) precio = Number(cb.dataset.precio);
      if (!precio) {
        const sp = item.querySelector('.item-price');
        if (sp) precio = Number(sp.innerText.replace(/\$|\.|,/g, ''));
      }
      subtotal += precio * qty;
    });
    document.getElementById('total').innerText = '$' + subtotal.toLocaleString('es-CO');
    document.getElementById('totalPedido').value = subtotal;
  }

  /* ── MOSTRAR ENTREGA ── */
  function mostrarEntrega() {
    const tipo = document.getElementById('tipoEntrega').value;
    document.getElementById('direccionField').style.display = tipo === 'A domicilio' ? 'block' : 'none';
  }

  /* ── MOSTRAR PAGO ── */
  function mostrarPago() {
    const tipo = document.getElementById('tipoPago').value;
    document.getElementById('efectivoField').style.display = tipo === 'Efectivo' ? 'block' : 'none';
    const infoPago = document.getElementById('infoPago');
    infoPago.style.display = (tipo && tipo !== 'Efectivo') ? 'block' : 'none';
    const nequi = document.getElementById('infoNequi');
    const daviplata = document.getElementById('infoDaviplata');
    const banco = document.getElementById('infoBanco');
    nequi.style.display = (tipo === 'Nequi' || tipo === 'Llave') ? 'block' : 'none';
    daviplata.style.display = tipo === 'Daviplata' ? 'block' : 'none';
    banco.style.display = tipo === 'Transferencia Bancolombia' ? 'block' : 'none';
  }

  /* ── ENVIAR PEDIDO ── */
  let ultimoEnvio = 0;

  function enviarPedido(e) {
    e.preventDefault();
    const ahora = Date.now();
    if (ahora - ultimoEnvio < 5000) {
      alert('⏳ Por favor espera unos segundos antes de enviar de nuevo.');
      return;
    }
    const platosMarcados = [...document.querySelectorAll('.check-plato')].filter(cb => cb.checked);
    if (platosMarcados.length === 0) {
      alert('🍔 Por favor selecciona al menos un plato antes de enviar el pedido.');
      return;
    }
    const nombre = document.getElementById('nombre').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const entrega = document.getElementById('tipoEntrega').value;
    const direccion = document.getElementById('direccion').value.trim();
    const pago = document.getElementById('tipoPago').value;
    const efectivo = document.getElementById('efectivoCliente').value.trim();
    const notas = document.getElementById('especificaciones').value.trim();
    const total = document.getElementById('total').innerText;

    let platos = '';
    document.querySelectorAll('.check-plato').forEach(cb => {
      if (!cb.checked) return;
      const item = cb.closest('.item');
      const qty = item.querySelector('.cantidad')?.value || '1';
      if (Number(qty) <= 0) return;
      let nombre_plato = cb.value;
      const tamano = item.querySelector('.tamano');
      if (tamano && tamano.selectedOptions[0]) nombre_plato += ' (' + tamano.selectedOptions[0].text + ')';
      const sabor = item.querySelector('.sabor');
      if (sabor && sabor.value) nombre_plato += ' — ' + sabor.value;
      const precio = item.querySelector('.item-price')?.innerText || '';
      platos += `  • ${qty}x ${nombre_plato} ${precio}\n`;
    });

    let mensaje = `🍔 *NUEVO PEDIDO — FILETTE*\n\n`;
    mensaje += `👤 *Cliente:* ${nombre}\n`;
    mensaje += `📞 *WhatsApp:* ${telefono}\n\n`;
    mensaje += `🛒 *PEDIDO:*\n${platos}\n`;
    mensaje += `📦 *Entrega:* ${entrega}\n`;
    if (entrega === 'A domicilio' && direccion) mensaje += `📍 *Dirección:* ${direccion}\n`;
    mensaje += `\n💰 *Pago:* ${pago}\n`;
    if (pago === 'Efectivo' && efectivo) mensaje += `💵 *Paga con:* $${efectivo}\n`;
    if (notas) mensaje += `\n📒 *Comentarios:* ${notas}\n`;
    mensaje += `\n💸 *TOTAL: ${total}*`;

    const numero = '573115251686';
    const url = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(mensaje);

    ultimoEnvio = Date.now();
    const btn = document.getElementById('btnEnviar');
    btn.disabled = true;
    btn.innerHTML = '⏳ Enviando...';
    setTimeout(() => {
      btn.disabled = false;
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.554 4.118 1.526 5.856L0 24l6.341-1.51A11.953 11.953 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.007-1.373l-.36-.213-3.727.887.917-3.619-.234-.372A9.818 9.818 0 1112 21.818z"/></svg> Enviar Pedido por WhatsApp`;
    }, 5000);

    // ── GUARDAR EN SHEETS ──
    const formData = new FormData();
    formData.append('entry.1614683440', nombre);
    formData.append('entry.638510177', telefono);
    formData.append('entry.1382440066', platos);
    formData.append('entry.1008114564', entrega);
    formData.append('entry.1202629542', direccion);
    formData.append('entry.585548520', pago);
    formData.append('entry.1638926367', efectivo);
    formData.append('entry.1442801612', notas);
    formData.append('entry.359734627', total);

    fetch('https://docs.google.com/forms/d/e/1FAIpQLSerXkWbC9IseNARPo7kyN8IXjEaB3BBHAxeginT9Ekkhsk-qQ/formResponse', {
      method: 'POST',
      mode: 'no-cors',
      body: formData
    });

    window.location.href = url;
  }