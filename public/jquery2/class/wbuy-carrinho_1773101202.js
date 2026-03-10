class wbuyCarrinho
{
    static total_itens_carrinho = 0;
    
    static setTotalItensCarrinho(qtd)
    {
        this.total_itens_carrinho = qtd;
    }
    
    static atualizaParcelamento(valor, valor_frete = 0, valor_desconto = 0)
    {
        let el = $('#carrinho .parcelamento');
        if(valor <= 0){
            el.html('');
            return;
        }
        
        el.html('<i class="ri-loader-4-line fa fa-2x fa-spin"></i>');
        $.post('shop_func.php', {funcao:'parcelamento', valor: valor, valor_frete:valor_frete, valor_desconto:valor_desconto, page:'carrinho'}, function(d){
            el.removeClass('hide').html(d);
        });
    }
    
    static loadCartAction(showCartMinimum = true, showFreteGratis = true)
    {
        if(!showCartMinimum && this.total_itens_carrinho > 0){
            $.post('loadcomponents', {modulo:'cart-minimum'}, function(d){
                $('#inc-cart-minimum').html(d);
            });
        }
    
        this.loadInputCart();
        this.loadBrindes();
        this.freteGratisMsg(showFreteGratis);
    }

    static loadInputCart()
    {
        if(this.total_itens_carrinho <= 0)
            return;
        
        $('#result_frete_cart').html('');
        $('.prazo_entrega_frete, .valor_entrega_frete', '.cart .item').remove();
        $.post('inc.php?meio=modulos/carrinho/calculo_frete', function(d){
            $('.calc-frete').html(d);
        });
    }
    
    static loadBrindes()
    {
        let el_brindes = $('#inc_brindes, .suspended-cart-brindes');
        
        if(this.total_itens_carrinho <= 0 || el_brindes.length === 0){
            el_brindes.html('');
            return;
        }

        $.post('loadcomponents', {modulo:'cart-brindes', total_itens: this.total_itens_carrinho}, function(d){
            el_brindes.html(d);
        });
    }
    
    static freteGratisMsg(showFreteGratis)
    {
        if(this.total_itens_carrinho <= 0 || !showFreteGratis){
            $('#inc_frete_gratis_msg').html('');
            return;
        }

        $.post('loadcomponents', {modulo:'cart-frete-gratis-msg'}, function(d){
            $('#inc_frete_gratis_msg').html(d);
        });
    }
    
    static seletorAtualizaQuantidade(el, permite_quantidade_double = false)
    {
        let _th = this;
        el.on('click', 'span', function(){
            let _this = $(this);
            let target = _this.parent().find('input:not([disabled])');
            let multiplo = parseFloat(target.data('multiplo')) || 1;
            let _min = parseFloat(target.attr('min')) || 1;
            let _max = parseFloat(target.attr('max')) || 999999;
            let val = permite_quantidade_double || isFloat(multiplo) ? parseFloat(target.val()) : parseInt(target.val());
            let newQtd = permite_quantidade_double ? 0.1 : 1;
            let new_val;

            if(multiplo !== 1){
                newQtd = multiplo;
                if(multiplo > _min)
                    _min = multiplo;
            }

            if(_this.hasClass('minus')){
                if(val > _min){
                    new_val = parseFloat(val - newQtd);
                    if(permite_quantidade_double || isFloat(multiplo))
                        new_val = new_val.toFixed(2);
                    target.val(new_val);
                    _th.atualizaQuantidade(target, new_val);
                }
            }else if(_this.hasClass('plus')){
                new_val = parseFloat(val + newQtd);
                if(new_val <= _max){
                    if(permite_quantidade_double || isFloat(multiplo))
                        new_val = new_val.toFixed(2);
                    target.val(new_val);
                    _th.atualizaQuantidade(target, new_val);
                }
            }
        });
    }
    
    static inputAtualizaQuantidade(el, permite_quantidade_double = false)
    {
        let _th = this;
        el.focusout(function(){
            let _this = $(this);
            let multiplo = parseFloat(_this.data('multiplo')) || 1;
            let val = permite_quantidade_double || isFloat(multiplo) ? parseFloat(_this.val()) : parseInt(_this.val());
            _th.atualizaQuantidade(_this, val);
        });
    }
    
    static atualizaQuantidade(el, qtd){
        let el_geral = $('#geral');
        let el_carrinho = $('#carrinho');
        let el_suspended_cart = $('.suspended-cart.open, .suspended-cart.active');
        let sku = el.parents('.item').data('sku');
        let valor_parcial = el.parents('.item').find('.valor_parcial');
        let valor_subtotal = el_geral.find('.carrinho_valor_subtotal');
        let valor_total = el_geral.find('.carrinho_valor_total');
        let valor_desconto = el_geral.find('.carrinho_valor_desconto');
        let valor_giftpack = el_geral.find('.carrinho_valor_giftpack');
        let valor_frete = el_geral.find('.carrinho_valor_frete');
        let input_quantidade = el.parent().find('input');
        let span_count = $('#carrinho .wrapper .cart-products .title .count');
        let total_itens_carrinho;
        let onCartPage = el_carrinho.length > 0;
        let hasSuspendedCart = el_suspended_cart.length > 0;
        
        if(!hasSuspendedCart)
            loadingPresent('Atualizando..');
        
        $.post('shop_func.php', {funcao:'atualizar_quantidade', sku:sku, qtd:qtd}, function(d){
            loadingRemove();

            if(d.code === '004'){
                wbCacheDelete('pages-home', function(){
                    loadingPresent('Calculando...');
                    setTimeout(function(){
                        window.top.location.href = 'carrinho/';
                    }, 500);
                });
                return;
            }

            total_itens_carrinho = d.itens.total_qtd;
            
            valor_subtotal.html(d.itens.valor_subtotal);
            valor_desconto.html(d.itens.valor_desconto);
            valor_giftpack.html(d.itens.valor_giftpack);
            valor_total.html(d.itens.valor_total);
            
            if(onCartPage){
                valor_parcial.html(d.itens.valor_parcial);
                valor_frete.html('R$0,00');
                input_quantidade.val(d.itens.quantidade);
    
                if(parseFloat(d.itens.valores.desconto) > 0){
                    valor_desconto.closest('.item').removeClass('hide');
                }else{
                    valor_desconto.closest('.item').addClass('hide');
                }
    
                if(d.message !== '')
                    openResponse('#response', d.message);
    
                wbuyCarrinho.atualizaParcelamento(d.itens.valor_total_double, 0, d.itens.valores.desconto);
                wbuyCarrinho.loadCartAction(cart_hide_msg_compra_minima, load_frete_gratis_msg);

                // listeners
                if(!hasSuspendedCart){
                    totalItensCarrinho.a = total_itens_carrinho;
                    putListener('totalItensCarrinho', total_itens_carrinho);
                    putListener('cacheListener', true);
                }
                //
            }

            span_count.text(`(${total_itens_carrinho})`);

            $('.shopcart .cart .sup, .cart-header-total-items').text(total_itens_carrinho);
            $('.shopcart .cart-amount, .cart-header-total-amount').text('R$'+number_format(d.itens.valores.total, 2, ',', '.'));
            wbuyCarrinho.setTotalItensCarrinho(total_itens_carrinho);
            
            if(hasSuspendedCart){
                el_suspended_cart.find('.item[data-sku="'+sku+'"] .valor_parcial').html(d.itens.valor_parcial);
                if(d.message !== ''){
                    el_suspended_cart.find('.item[data-sku="'+sku+'"] .quantidade-seletor input').val(d.itens.quantidade);
                    openResponse('#response', d.message);
                }
                
                wbuyCarrinho.loadBrindes();
            }
        }, 'json');
    }
    
    static cartRemoveProduct(sku, callback = null)
    {
        let _th = this;
        let total_itens_carrinho = 0;
        
        loadingPresent('Removendo...');
        $.post('shop_func.php', {funcao:'remover_produto', sku:sku}, function(d){
            total_itens_carrinho = d.itens.total_items;
            _th.setTotalItensCarrinho(total_itens_carrinho);
            totalItensCarrinho.a = total_itens_carrinho;
            putListener('totalItensCarrinho', total_itens_carrinho);
            putListener('cacheListener', true);
            _th.cartResponseItemRemove(sku, d);
            loadingRemove();

            if(d.code.toString() === '004'){
                setTimeout(function(){
                    window.top.location.href = 'carrinho/';
                }, 500);
                return;
            }

            // recarrega os brindes
            wbuyCarrinho.loadBrindes();

            if(typeof callback == 'function')
                callback(d);
        }, 'json');
    }
    
    static cartRemoveKit(kitId, callback = null, kit_name = 'KIT'){
        let _th = this;
        let total_itens_carrinho = 0;
        confirmaSA('Confirma a remoção de todos os produtos relacionados a este <?= $kits_config_name ?> de seu carrinho?', function(){
            loadingPresent('Removendo...');
            $.post('shop_func.php', {funcao:'remover_kit', kit_id:kitId}, function(d){
                total_itens_carrinho = d.itens.total_items;
                _th.setTotalItensCarrinho(total_itens_carrinho);
                totalItensCarrinho.a = total_itens_carrinho;
                putListener('totalItensCarrinho', total_itens_carrinho);
                putListener('cacheListener', true);
                
                if(d.itens.hide_itens){
                    d.itens.hide_itens.forEach(function(id){
                        _th.cartResponseItemRemove(id, d, 'kit');
                    });
                }else{
                    _th.cartResponseItemRemove(kitId, d, 'kit');
                }
                
                loadingRemove();
                
                if(total_itens_carrinho <= 0){
                    // atualiza a pagina atual
                    setTimeout(function(){
                        location.reload();
                    }, 1000);
                }else{
                    // recarrega os brindes
                    wbuyCarrinho.loadBrindes();
                }
                
                if(typeof callback == 'function')
                    callback(d);
            }, 'json');
        }, {
            "title": "Remover "+kit_name+" do carrinho",
            "confirm": "Remover",
            "deny": "Manter",
        });
    }
    
    static cartRemoveBrinde(sku)
    {
        let _th = this;
        confirmaSA('Confirma a remoção deste brinde de seu carrinho?', function(){
            $.post('shop_func.php', {funcao:'remover_brinde', sku:sku}, function(d){
                total_itens_carrinho = d.itens.total_items;
                _th.setTotalItensCarrinho(total_itens_carrinho);
                totalItensCarrinho.a = total_itens_carrinho;
                putListener('totalItensCarrinho', total_itens_carrinho);
                putListener('cacheListener', true);
                _th.cartResponseItemRemove(sku, d);
                loadingRemove();
            }, 'json');
        }, {
            "title": "Remover brinde",
            "deny": "Manter",
            "confirm": "Remover",
        });
    }
    
    static cartResponseItemRemove(identificador, d, tipo = 'sku')
    {
        let el_carrinho = $('#carrinho');
        if(el_carrinho.length > 0 || $('.suspended-cart .drop-list').length > 0){
            let produto = d.itens.produto ?? [];
            let produto_variant = [];
            
            if(produto){
                if('cor_nome' in produto && produto['cor_nome'] !== '')
                    produto_variant.push(produto['cor_nome']);
    
                if('variacao_nome' in produto && produto['variacao_nome'] !== '')
                    produto_variant.push(produto['variacao_nome']);
            }
            
            let _parents = tipo.trim() === 'kit' ? $('#carrinho .item[data-kitid="'+identificador+'"]') : $('#carrinho .item[data-sku="'+identificador+'"]');
            
            if(_parents.length > 0){
                let valor_subtotal = el_carrinho.find('.valor_subtotal');
                let valor_total = el_carrinho.find('.valor_total');
                let valor_desconto = el_carrinho.find('.valor_desconto');
                let valor_giftpack = el_carrinho.find('.valor_embalagem');
                let span_count = $('#carrinho .wrapper .cart-products .title .count');
                let valor_frete = el_carrinho.find('.valor_frete');
                
                if(d.itens.valor_total != null)
                    valor_total.html(d.itens.valor_total);
                
                if(d.itens.valor_subtotal != null)
                    valor_subtotal.html(d.itens.valor_subtotal);
                
                if(d.itens.valor_desconto != null)
                    valor_desconto.html(d.itens.valor_desconto);
                
                if(d.itens.valor_giftpack != null)
                    valor_giftpack.html(d.itens.valor_giftpack);
                
                valor_frete.html('R$0,00');
                span_count.text(`(${d.itens.total_qtd})`);
                
                if('valores' in d.itens && d.itens.valores.desconto != null){
                    if(parseFloat(d.itens.valores.desconto) > 0){
                        valor_desconto.closest('.item').removeClass('hide');
                    }else{
                        valor_desconto.closest('.item').addClass('hide');
                    }
                }
    
                $('.shopcart .cart .sup, .cart-header-total-items').text(d.itens.total_qtd);
                this.loadCartAction();
                
                if('valores' in d.itens && d.itens.valores.total != null){
                    $('.shopcart .cart-amount, .cart-header-total-amount').text('R$'+number_format(d.itens.valores.total, 2, ',', '.'));
                    this.atualizaParcelamento(d.itens.valores.total, 0,  d.itens.valores.desconto);
                }

                _parents.slideUp(500, function(){
                    $(this).remove();
                    
                    if($('#carrinho .cart:visible .item').length === 0){
                        setTimeout(function(){
                            location.href = 'carrinho/';
                        }, 500);
                    }
                });
            }

            if(produto['produto'] !== undefined){
                var google_remove_from_cart = {
                    'items': [
                        {
                            'item_name': produto.produto,
                            'item_id': produto.sku,
                            'price': produto.valor_unitario,
                            'item_variant': produto_variant.join(' - '),
                            'quantity': produto.quantidade,
                        }
                    ]
                };

                if(['', 'dataLayer'].includes(google_gtag_collect)){
                    dataLayer.push({'ecommerce':null});
                    dataLayer.push({
                        'event': 'remove_from_cart',
                        'ecommerce': google_remove_from_cart
                    });
                }

                if(['', 'gtag'].includes(google_gtag_collect) && typeof gtag === 'function')
                    gtag('event', 'remove_from_cart', google_remove_from_cart);
            }
        }
    }
    
    static cartRemoveAll()
    {
        confirmaSA('Confirma a remoção de todos os itens de seu carrinho?', function(){
            wbCacheDelete('pages-home');
            loadingPresent('Limpando seu carrinho...');
            $.post('shop_func.php', {funcao:'clear-cart'}, function(d){
                $('#response').html(d);
            });
        }, {
            "title": "Limpar carrinho",
            "deny": "Manter",
            "confirm": "Remover",
        });
    }
}
