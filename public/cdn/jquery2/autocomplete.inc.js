var autoCompleteValue = '';
function autoComplete(element){
	$(document).find(element).each(function(index, element) {
		var _this = $(this);
		var _parent = _this.parent();
		var data = _this.data();
		var url = data.url;
		var backdrop = 'backdrop' in data ? data.backdrop : false;
		var boxquery;
		var timer;
		
		if(!url)
			return;
		
		if(_parent.children('.boxquery').length == 0){
	        _parent.css({'position':'relative'});
			$('<div class="boxquery'+ (backdrop ? ' backdrop' : '') +'"></div>').insertAfter(element);
		}
		
		boxquery = _parent.children('.boxquery');
		
		_this.unbind('keyup focus').bind('keyup focus', function(e){
			e.stopPropagation();
			
			var input = $(this).val();
			var items = [];
			var key = e.keyCode || e.which;
			
			if(!input)
				return;
			
			autoCompleteValue = input;
			
			if(key == 40){
				boxquery.find('.item:first').focus();
				return;
			}
			
			if(timer){
				clearTimeout(timer);
			}
			
			timer = setTimeout(function(){
				$.getJSON(url, {src:input}, function(data){
					$.each(data, function(k, v){
						items.push('<div class="item" tabindex="'+(k + 1)+'" data-id="'+v.id+'" data-retorno="'+v.retorno+'">'+v.texto+'</div>');
					});

					if(items.length >= 1){
						html = items.join("");
						boxquery.addClass('open').html(html);
					}else{
						boxquery.removeClass('open').html('');
					}
				});
			}, 400);
		});
		
		boxquery.on('keyup', function(e){
			var key = e.keyCode || e.which,
				_el = $(this),
				_this = _el.find('.item:focus');
			if(key == 40) {
            	_this.next().focus();
			}else if(key == 38){
				if(_this.prev().length == 0)
					_el.prev().focus();
				else
					_this.prev().focus();
			}else if(key == 13){
				_this.click();
			}
		});
		
    });
	
	$(document).on('click', function(e){
		if(!$(e.target).closest('.autocomplete, .acomplete').length)
			$('.boxquery:not(.backdrop)').removeClass('open').html('');
	}).on('keydown', function(e){
		var key = e.keyCode || e.which;
		if(key == 27)
			$('.boxquery').removeClass('open').html('');
	});
}

function stopAutoComplete(element){
	$(document).find(element).each(function(index, element) {
        var _this = $(this),
			_parent = _this.parent(),
			boxquery = _parent.children('.boxquery');
		boxquery.remove();
		
		_this.unbind('keyup focus').bind('keyup focus', function(e){
			e.stopPropagation();
			return;
		});
    });
}

function returnBoxquery(retorno){
	$(document).on('click', '.boxquery .item', function(e){
		e.stopPropagation();
		var _this = $(this),
			_parent = _this.parent('.boxquery').prev(),
			dados = {
				id: _this.data('id'),
				retorno: _this.data('retorno'),
				texto: _this.html(),
				parent: _parent
			}
		_parent.val(dados.retorno);
		_this.parent('.boxquery').removeClass('open').html('');
		retorno(dados);
	});
}
