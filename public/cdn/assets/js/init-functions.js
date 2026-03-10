function initFunctions(tipo){
	
	if(tipo == 'basic')
		return false;
	
	//
	$(document).on('click', '.open-menu', function(){
		$(this).parents('.item[contextmenu]').contextMenu({x: mouseX, y: mouseY});
	});
	//
	
	// initialize elements
	setSelect2('.select2');
	
	setDatepicker('.datepicker');
	setDatepickerF('.datepickerf');
	setTimepicker('.clockpicker');
	setDatepickerLinked('#from', '#to');
	allCheck('.allcheck');
	allCheckParent('.allcheck-parent');
	
	setColor('.color'); // abre a caixa do colorpicker
	
	$('.content').find('.color').each(function() {
		let color = $(this).val();
		$(this).parent().find('.input-group-text').css({'background-color':color});
	});
	
	$('input.data, input.vlr, input[type=number]').on('click focus', function(){
		this.select();
	});
	//
	
	// initialize masks
	setMaskDate('.data');
	setMaskTime('.hora');
	setMaskTime('.horario', '99:99:99');
	setMaskCEP('.cep');
	setMaskCPF('.cpf');
	setMaskCNPJ('.cnpj');
	setMaskDocumentos('.docs');
	setMaskTelefone('.telefone');
	setPriceFormat('.vlr');
	setMaskCC('.maskCC');
	
	setContextMenu();
	initSortable();
}

function setContextMenu(seletor){
	$.contextMenu({
        selector: seletor || '.item[contextmenu]',
        build: function($trigger, e) {
			var items = $('menu', e.currentTarget);
            return {
                callback: function(key, options) {
                    //
                },
				animation: {duration: 0},
				items: $.contextMenu.fromMenu(items)
            };
        }
    });
}
