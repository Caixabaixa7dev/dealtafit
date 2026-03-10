var interval = 0,
	centsLimit = centsLimit || 2,
	root_wconfig = root_wconfig || '';

var datetimepicker_icons = {
	time: 'fa fa-clock-o',
	date: 'fa fa-calendar',
	up: 'fa fa-chevron-up',
	down: 'fa fa-chevron-down',
	previous: 'fa fa-chevron-left',
	next: 'fa fa-chevron-right',
	today: 'fa fa-check',
	clear: 'fa fa-trash',
	close: 'fa fa-remove'
};

function setCookie(cname, cvalue, exdays, callback = null)
{
    const d = new Date();
    d.setTime(d.getTime() + (exdays*24*60*60*1000));
    const expires = "expires="+ d.toUTCString();
    document.cookie = cname + "=" + cvalue + ";" + expires + ";path=/";
    
    if(typeof callback == 'function')
        callback();
}

function getCookie(cname) {
    var name = cname + "=";
    var decodedCookie = decodeURIComponent(document.cookie);
    var ca = decodedCookie.split(';');
    for(var i = 0; i <ca.length; i++) {
        var c = ca[i];
        while (c.charAt(0) == ' ') {
            c = c.substring(1);
        }
        if (c.indexOf(name) == 0) {
            return c.substring(name.length, c.length);
        }
    }
    return "";
}

function deteleCookie(cname){
	document.cookie = cname + "=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
}

function openResponse(camada, data, slideUp = true)
{
	clearTimeout(interval);
	
	if($(camada).length === 0){
		let ins = camada.replace(/#/, '');
		$('body').prepend(`<div id="${ins}" style="position: fixed; width:300px; left:50%; top:20px; margin-left:-150px; z-index:99999; background-color:#F60; color:#FFF; text-align:center; padding: 10px; display:none; border-radius:5px; box-shadow: 0 0 10px rgba(0,0,0,0.5); line-height: 22px;"></div>`);	
	}
	
	$(camada).slideUp('fast');
	$(camada).html(data);
	$(camada).slideDown('fast');
	
	// oculta o alerta caso nao tenha nada a mostrar alem de scripts
	let clone = $('#response').clone();
	let content = $(clone).find('script');
	
	content.each(function(){
		$(this).remove();
	});
	
	if($(clone).text() == ''){
		$(camada).hide();
		return false;
	}
	//
	
	if(slideUp){
		interval = setTimeout(function(){
			$(camada).slideUp('slow');
		}, 5000);
		
		$(camada).click(function(){
			$(camada).slideUp('fast');
			clearTimeout(interval);
		});
	}
}

function setSelect2(el){
	$(el).SumoSelect({
		search: true,
		searchText: 'Pesquisar',
		placeholder: 'Pesquisar',
		noMatch: 'Nenhum resultado para \"{0}\"',
		captionFormat: '{0} selecionados',
		captionFormatAllSelected: 'Selecionados todos os {0}',
		selectAll: $(el).data('all') == '1' ? true : false,
		locale: ['OK', 'Cancelar', 'Selecionar todos'],
		forceCustomRendering: true,
	});
	
	$('#geral').find(el).each(function(){
		if($(this).data('change') != '0'){
			$(this).on('change', function(){
				$(this)[0].sumo.reload();
			});
		}
	});
}

function setDatepicker(el){
	$(el).datetimepicker({
		useCurrent: false,
		format: 'DD/MM/YYYY',
		icons: datetimepicker_icons
	});
}

function setDatepickerF(el){
	$(el).datetimepicker({
		useCurrent: false,
		format: 'DD/MM/YYYY',
		minDate: moment(),
		icons: datetimepicker_icons
	});
}

function setTimepicker(el){
	$(el).datetimepicker({
		useCurrent: true,
		format: 'HH:mm',
		icons: datetimepicker_icons,
	});
}

function setDatepickerLinked(from, to){
	$(from).datetimepicker({
		format: 'DD/MM/YYYY',
		icons: datetimepicker_icons,
		useCurrent: false,
	});
	$(to).datetimepicker({
		format: 'DD/MM/YYYY',
		icons: datetimepicker_icons,
		useCurrent: false,
	});
	$(from).on("dp.change", function (e) {
		$(to).data("DateTimePicker").minDate(e.date);
	});
	$(to).on("dp.change", function (e) {
		$(from).data("DateTimePicker").maxDate(e.date);
	});
}

function setMaskDate(el){
	$(el).mask('99/99/9999');
}

function setMaskTime(el, msk = "99:99") {
    $(el).mask(msk)
}

function setMaskCEP(el){
	$(el).mask('99999-999');
}

function setMaskCPF(el){
	$(el).mask('999.999.999-99');
}

function setMaskCC(el){
	$(el).on('keypress blur', function(){
		mascara(this, mcc);
	});
}

function setMaskCNPJ(el){
	$(el).mask('99.999.999/9999-99');
}

function setMaskDocumentos(element){
	$(element).focusout(function(){
		var doc, element2;
		element2 = $(this);
		element2.unmask();
		doc = element2.val().replace(/\D/g, '');
		if(doc.length < 14) {
			element2.mask("999.999.999-9?9999");
		} else {
			element2.mask("99.999.999/9999-99");
		}
	}).trigger('focusout');
}

function setMaskTelefone(element){
	$(element).focusout(function(){
		var phone, element;
		element = $(this);
		element.unmask();
		phone = element.val().replace(/\D/g, '');
		if(phone.length > 10) {
			element.mask("(99)99999-999?9");
		} else {
			element.mask("(99)9999-9999?9");
		}
	}).trigger('focusout');
}

function setUnmask(el){
	$(el).trigger('unmask');
}

function setPriceFormat(element){
	var el = element || '.vlr';
	$(el).priceFormat({
		clearPrefix: true,
		centsLimit: centsLimit || 2,
		prefix:'',
		centsSeparator: ',',
	    thousandsSeparator: '.',
		clearOnEmpty: false
	});
}

function setCEPAuto(el, url, callback){
	$(document).on('blur', el, function(){
		// adiciona um input caso nao exista
		if($('input[name=cepDigitado]').length == '0')
			$(this).parents('form').append('<input type="hidden" name="cepDigitado">');

		let cep = $(this).val();
		let cepAtual = $('input[name=cepDigitado]').val();

		if(cep != cepAtual && cep != '' && cep != '_____-___'){
			$('input[name=endereco], input[name=bairro], input[name=cidade]').attr('placeholder', 'Carregando...');
			$.post(url, {cep:cep}, function(data){
				if(data){
					$('input[name=endereco]').val(data.logradouro);
					$('input[name=bairro]').val(data.bairro);
					$('input[name=cidade]').val(data.cidade);
					$('select[name=uf]').val(data.estado).trigger('change');
					if(data.logradouro)
						$('input[name=endnum]').focus().select();
					
					if(typeof callback === 'function')
						callback(data);
				}
				$('input[name=endereco], input[name=bairro], input[name=cidade]').removeAttr('placeholder');
			}, 'json');
		}
		$('input[name=cepDigitado]').val(cep);

	});
}

function getFile(input, out){
	if(input.files && input.files[0]){
		var reader = new FileReader();
		
		reader.onload = function (e) {
			$(out).attr('src', e.target.result);
		};
		
		reader.readAsDataURL(input.files[0]);
	}
}

function allCheck(el){
	$(el).click(function(){
		let checked = $(this).prop('checked');
		if(checked)
			$('.checkbox:visible:not(:disabled)').not(this).prop('checked', true).change();
		else
			$('.checkbox:not(:disabled)').not(this).prop('checked', false).change();
	});
}

function allCheckParent(el){
	$(el).click(function(){
		let checked = $(this).prop('checked');
		if(checked)
			$(this).parents('.togglecheck').find('[type=checkbox]:visible:not(:disabled)').not(this).prop('checked', true).change();
		else
			$(this).parents('.togglecheck').find('[type=checkbox]:not(:disabled)').not(this).prop('checked', false).change();
	});
}

function loadingPresent(t, time, zindex = 9999999999)
{
    let el_body = $('body'); 
	if(el_body.find('.loading').length === 0){
		$(`
            <style>.loading{position:fixed;left:0;top:0;z-index:${zindex};width:100%;height:100%;
            background-color:rgba(0,0,0,0.5);color:#000;display:flex;flex-direction:column;
            justify-content:center;text-align:center;visibility:hidden;opacity:0;transition:all .5s ease}
            .loading .c{padding:15px;background-color:#FFF;border-radius:3px;width:100%;max-width:300px;margin:auto}
            .loading .c i{font-size:30px;line-height:30px;display:inline-block;vertical-align:middle}
            .loading .c span{margin-left:5px;line-height:16px;display:inline-block;vertical-align:middle}
            .loading.present{visibility:visible;opacity:1}</style>
            <div class="loading">
                <div class="c">
                    <i class="fa fa-spinner fa-spin"></i>
                    <span>${t}</span>
                </div>
            </div>
        `).prependTo('body');
	}else{
        el_body.find('.loading span').text(t);
	}

	$('.loading').addClass('present');
	if(time) setTimeout(function(){
		loadingRemove()
	}, time)
}

function loadingRemove() {
	$('.loading').removeClass('present').delay(300);
}

function hideExclui(url, dados, el, slide, loading){
	var parent = $(el).parents('.item');
	var title = parent.data('title');
	
	slide = slide == false ? false : true;
	loading = loading == false ? false : true;
	
	var texto = title ? `"${title}"\n\nConfirma a remoção?` : 'Confirma a remoção deste item?';
	
	if(confirm(`${texto}\n\nEste procedimento não poderá ser desfeito!`)){
		if(loading){
			loadingPresent('Processando...');
		}
		$.post(url, dados, function(d){
			openResponse('#response', d);
			if(loading){
				loadingRemove();
			}
			if(slide){
				parent.slideUp('fast', function(){
					$(this).remove();
					
					if($('.table.posicionamento').length >= 1)
						$('.posicionamento').trigger('sortchange');
				});
			}
		});
	}
}

function printer(seletor, title){
	setTimeout(function(){
		$(seletor).printElement({
			overrideElementCSS:[
				`${root_wconfig}bootstrap/css/bootstrap.min.css`,
				`${root_wconfig}font-awesome/css/font-awesome.min.css`,
				`${root_wconfig}css/css.css`,
				`default/default.css`
			],
			pageTitle: title
		});
	}, 500);
}

function printerFull(seletor, title){
	$(seletor).print({
		title: title
	});
}

function setColor(element){
	
	$(document).find('.color').each(function(index, element) {
		let color = $(this).val();
		$(this).parent().find('.input-group-text').css({'background-color':color});
	});
	
	$(element).colorpicker({
		customClass: 'absolute',
		align: 'left'
	}).on('changeColor.colorpicker', function(event){
	  	$(this).parent().find('.input-group-text').css({'background-color':event.color.toString()});
	});
}

function setColorHex(element){
	$(element).colorpicker({
		customClass: 'absolute',
		align: 'left',
		format: 'hex'
	}).on('changeColor.colorpicker', function(event){
	  	$(this).parent().find('.input-group-text').css({'background-color':event.color.toHex()});
	});
}

function double(vlr) {
    let retorno = vlr.replace('.', '').replace(',', '.');
    let numero = parseFloat(retorno);
    return numero.toFixed(2);
}

function round(valor){
	return parseFloat(valor).toFixed(2);
}

function popUp(URL, largura, altura) {
	w = largura;
	h = altura;
	if(screen.width){
		var winl = (screen.width-w)/2;
		var wint = (screen.height-h)/2;
	}else{
		winl = 0;wint =0;
	}
	if (winl < 0) winl = 0;
	if (wint < 0) wint = 0;
	var settings = 'height=' + h + ',';
	settings += 'width=' + w + ',';
	settings += 'top=' + wint + ',';
	settings += 'left=' + winl + ',';
	settings += 'toolbar=no,location=no,status=no,scrollbars=yes,resizable=no';
	win = window.open(URL, "pagina",  settings);
	win.window.focus();
}

function number_format( number, decimals, dec_point, thousands_sep ) {
    // %        nota 1: Para 1000.55 retorna com precisão 1 no FF/Opera é 1,000.5, mas no IE é 1,000.6
    // *     exemplo 1: number_format(1234.56);
    // *     retorno 1: '1,235'
    // *     exemplo 2: number_format(1234.56, 2, ',', ' ');
    // *     retorno 2: '1 234,56'
    // *     exemplo 3: number_format(1234.5678, 2, '.', '');
    // *     retorno 3: '1234.57'
    // *     exemplo 4: number_format(67, 2, ',', '.');
    // *     retorno 4: '67,00'
    // *     exemplo 5: number_format(1000);
    // *     retorno 5: '1,000'
    // *     exemplo 6: number_format(67.311, 2);
    // *     retorno 6: '67.31'
 
    var n = number, prec = decimals;
    n = !isFinite(+n) ? 0 : +n;
    prec = !isFinite(+prec) ? 0 : Math.abs(prec);
    var sep = (typeof thousands_sep == "undefined") ? ',' : thousands_sep;
    var dec = (typeof dec_point == "undefined") ? '.' : dec_point;
 
    var s = (prec > 0) ? n.toFixed(prec) : Math.round(n).toFixed(prec); //fix for IE parseFloat(0.55).toFixed(0) = 0;
 
    var abs = Math.abs(n).toFixed(prec);
    var _, i;
 
    if (abs >= 1000) {
        _ = abs.split(/\D/);
        i = _[0].length % 3 || 3;
 
        _[0] = s.slice(0,i + (n < 0)) +
              _[0].slice(i).replace(/(\d{3})/g, sep+'$1');
 
        s = _.join(dec);
    } else {
        s = s.replace('.', dec);
    }
 
    return s;
}

function initSortable(){
	//ordena os campos
	//class[posicionamento] = ativa a classe
	//rel = link de destino
	$('.posicionamento').sortable({
		opacity: 0.8,
		cursor: 'move',
		cancel: '.no-sortable',
		scroll: false,
		update: function() {
			var _th = $(this);
			var funcao = _th.data('funcao') || 'posicionamento';
			var order = _th.sortable("serialize") + '&funcao=' + funcao;
			var rel = _th.attr('rel');
			$.post(rel, order, function(theResponse){
				openResponse('#response', theResponse);
			});
		},
		create: function(){
			var list = this;
            $(list).height($(list).height());
		},
	}).unbind('sortchange').on('sortchange', function(){
		var list = this;
		$(list).removeAttr('style');
		setTimeout(function(){
			$(list).height($(list).height());
		}, 300);
	});
	
	$('.posicionamento').find('select').addClass('no-sortable');
}

function setTagsInput(el, defaultText){
	$(el).tagsInput({
		width:'100%',
		defaultText: defaultText || '+ tag',
		delimiter: [';']
	});
}

function confirma(message, url, silent){
	if(confirm(message)){
		if(silent){
			$.post(url, function(d){
				openResponse('#response', d);
			});
		}else{
			document.location.href = url;
		}
	}
}

function confirmaSA(message, callback, { confirm = 'Sim', deny, title = '', type = '' } = {}, showCancelButton = true) {
    swal({
        title: title,
        text: message,
        html: true,
        type: type || 'warning',
        showCancelButton: showCancelButton,
        focusCancel: true,
        confirmButtonText: confirm,
        cancelButtonText: deny || decodeURIComponent(escape('Não')),
        confirmButtonClass: 'btn-success',
    }, (v) => {
        if (v && callback) {
            callback();
        }
    });
    
    $('.sweet-overlay').css({'z-index':9999999998});
    $('.sweet-alert').css({'z-index':9999999999});
}

function confirmaSWAL(message, callback, buttons = ['Confirmar', 'Fechar']){
    Swal.fire({
        title: '',
        html: message,
        icon: 'warning',
        showCancelButton: true,
        focusCancel: true,
        confirmButtonText: buttons[0],
        cancelButtonText: buttons[1],
    }).then(v => {
        if(!v.isConfirmed)
            return;
        if(callback)
            callback();
    });
}

function alertSA(message, {title = '', type = 'warning', confirm = 'OK'} = {}){
	swal({
		title: title,
		text: message,
		html: true,
		type: type,
		showCancelButton: false,
		focusCancel: false,
		confirmButtonText: confirm,
		confirmButtonClass: 'btn-success',
	});
}

function showHidePass(){
	// show or hide pass on input
	$('body').find('form input[type=password]').each(function(){
		var _th = $(this);
		var _parent = _th.parent();

		_parent.css({'position': 'relative'});
		_parent.append('<span style="position: absolute; right: 10px; top: 50%; margin-top: -8px; font-size: 16px; line-height:16px; cursor: pointer; color: #444;" class="show_pass"><i class="ri-eye-line"></i></span>');
	});

	$('body').on('click', '.show_pass', function(){
		var _th = $(this);
		var _parent = _th.parent();

		_th.removeClass('show_pass').addClass('hide_pass').html('<i class="ri-eye-off-line"></i>');
		_parent.find('input[type=password]').attr('type', 'text');
	});

	$('body').on('click', '.hide_pass', function(){
		var _th = $(this);
		var _parent = _th.parent();

		_th.removeClass('hide_pass').addClass('show_pass').html('<i class="ri-eye-line"></i>');
		_parent.find('input[type=text]').attr('type', 'password');
	});
	//
}

function copyText(el){
	var copied = false;
	var clipboard = new ClipboardJS(el);
	
	clipboard.on('success', function(e){
		if(copied) return;
		
		copied = true;
		openResponse('#response', 'Copiado para sua área de transferência');
		e.clearSelection();
	});
}

function createListener(){
	return {
		aInternal: '',
		aListener: function(val) {},
		set a(val) {
			this.aInternal = val;
			this.aListener(val);
		},
		get a() {
			return this.aInternal;
		},
		registerListener: function(listener) {
			this.aListener = listener;
		}
	};
}

function putListener(type, value)
{
    const event = new CustomEvent(type, { detail: value });
    window.dispatchEvent(event);
}

function readListener(type, callback)
{
    window.addEventListener(
        type,
        (e) => {
            callback(e.detail);
        },
    );
}

function setInputAutocomplete(el, serviceUrl){
	$(el).each(function(){
		let _th = $(this);
		let name = _th.data('name');
		let value = _th.data('value') || '';
		let selectedtext = _th.val() || 'Nenhum';
		let required = !!_th.attr('required');
		let div_name = 'field_input_'+name;

		div_name = div_name.replace(/[\[\]]/g, '');

		$(`<div id="${div_name}" class="autocomplete-inputs">`).insertBefore(_th);
		_th.appendTo(`#${div_name}`);

		let _required = required ? ' required' : '';

		if($(`input[name="${name}"]`).length === 0)
			$(`<input type="hidden" class="form-control" name="${name}" value="${value}"${_required} />`).appendTo(`#${div_name}`);

		let _parent = _th.parent('.autocomplete-inputs');
		if($('.selected-value', _parent.prev('.label')).length === 0){
			$(`<span class="selected-value"><strong>Selecionado:</strong> ${selectedtext}</span>`).appendTo(_parent.prev('.label'));
		}
	});

	$(el).autocomplete({
		serviceUrl: serviceUrl,
		onSelect: function (suggestion) {
			let _th = $(this);
			let _parent = _th.parent('.autocomplete-inputs');
			let name = _th.data('name');
			let input_hidden = $(`input[name="${name}"]`);
			input_hidden.val(suggestion.data);

			if(suggestion.data){
				$('.selected-value', _parent.prev('.label')).html(`<strong>Selecionado:</strong> ${suggestion.value}`);
			}
		}
	}).on('keyup', function(){
		let _th = $(this);
		let _parent = _th.parent('.autocomplete-inputs');
		let val = _th.val();
		let name = _th.data('name');
		let input_hidden = $(`input[name="${name}"]`);

		if(val == ''){
			input_hidden.val('');
			$('.selected-value', _parent.prev('.label')).html(`<strong>Selecionado:</strong> Nenhum`);
		}
	});
}

function copyToClipboard(element, callback) {
	let $temp = $("<input>");
	$("body").append($temp);
	$temp.val($(element).text()).select();
	document.execCommand("copy");
	$temp.remove();
	
	if(typeof callback == 'function')
		callback();
}

function mascara(o,f){
	v_obj=o
	v_fun=f
	setTimeout("execmascara()",1)
}
function execmascara(){
	v_obj.value=v_fun(v_obj.value)
}

function mcc(v){
	v=v.replace(/\D/g,"");
	v=v.replace(/^(\d{4})(\d)/g,"$1 $2");
	v=v.replace(/^(\d{4})\s(\d{4})(\d)/g,"$1 $2 $3");
	v=v.replace(/^(\d{4})\s(\d{4})\s(\d{4})(\d)/g,"$1 $2 $3 $4");
	return v;
}
