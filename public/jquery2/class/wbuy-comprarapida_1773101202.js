class wbuyCompraRapida
{
    static instances = new Map();

    static render(produto, containerId)
    {
        // Destroi instancia anterior
        if(this.instances.has(containerId))
            this.instances.get(containerId).destroy();

        // Cria nova instancia
        const instance = new wbuyCompraRapida(produto, containerId);
        this.instances.set(containerId, instance);
        return instance;
    }

    static updateProduto(containerId, novoProduto)
    {
        const instance = this.instances.get(containerId);
        if(instance)
            instance.updateProduto(novoProduto);
    }

    constructor(produto, container)
    {
        this.produto = produto;
        this.container = $(container);
        this.selected = { cor: null, tamanho: null };
        this.render();
    }

    updateProduto(novoProduto)
    {
        this.produto = novoProduto;
        this.selected = { cor: null, tamanho: null };
        this.render();
    }

    destroy()
    {
        this.container.empty();
        this.container.off(); // Remove event listeners
    }

    // Retorna lista unica de atributos (ordenados)
    getUniqueAttrs(attr)
    {
        const seen = new Map();
        this.produto.variacoes.forEach(v => {
            const atributo = v?.atributos?.[attr];
            if(atributo && atributo.id != null)
                seen.set(atributo.id, atributo);
        });

        let arr = Array.from(seen.values());

        arr.sort((a, b) => {
            const nomeA = typeof a?.nome === 'string' ? a.nome : '';
            const nomeB = typeof b?.nome === 'string' ? b.nome : '';

            const posA = parseInt(a?.posicao, 10);
            const posB = parseInt(b?.posicao, 10);

            // ordenacao principal por nome (somente para 'cor')
            if(attr === 'cor'){
                const cmp = nomeA.localeCompare(nomeB, 'pt', { numeric: true });
                if (cmp !== 0) return cmp;
            }

            // fallback / ordenacao final por posicao
            return (isNaN(posA) ? 0 : posA) - (isNaN(posB) ? 0 : posB);
        });

        return arr;
    }

    // Render principal
    render() {
        this.container.empty();
        if(!compra_rapida_config.hide_title)
            this.container.append(`<h3 class="produto">${this.produto.nome}</h3>`);
        
        this.container.append(`<div class="estoque"></div>`);

        const cores = this.getUniqueAttrs("cor");
        const tamanhos = this.getUniqueAttrs("tamanho");

        // Renderiza as opcoes
        if (cores.length) this.renderOptions("cor", cores);
        if (tamanhos.length) this.renderOptions("tamanho", tamanhos);

        // Seleciona primeira COMBINACAO valida (nao separadamente)
        let primeiraCombinacaoValida = null;

        // Procura a primeira variacao com estoque
        for (let variacao of this.produto.variacoes) {
            if (parseInt(variacao.estoque) > 0) {
                primeiraCombinacaoValida = {
                    cor: variacao.atributos.cor,
                    tamanho: variacao.atributos.tamanho
                };
                break;
            }
        }

        if (primeiraCombinacaoValida) {
            if (primeiraCombinacaoValida.cor) {
                this.selected.cor = primeiraCombinacaoValida.cor.id;
                this.container.find(`.opt[data-attr="cor"][data-id="${primeiraCombinacaoValida.cor.id}"]`).addClass('active');
            }

            if (primeiraCombinacaoValida.tamanho) {
                this.selected.tamanho = primeiraCombinacaoValida.tamanho.id;
                this.container.find(`.opt[data-attr="tamanho"][data-id="${primeiraCombinacaoValida.tamanho.id}"]`).addClass('active');
            }
        }

        this.updateInfo();

        // IMPORTANTE: Aplica o filtro inteligente logo apos selecionar
        if(this.selected.cor || this.selected.tamanho)
            this.updateAvailability();
    }

    // Renderiza botoes de opcoes
    renderOptions(attr, list)
    {
        if(!list.length || !list[0].id)
            return;
        
        let div = '';
        if(attr === "cor"){
            div = $(`
                <div class="grupo cores" data-attr='${attr}' data-produtoid="${this.produto.id}">
                    <div class="t cor-nome">
                        <span class="name-cor">${this.produto.nome_cor}</span>
                        <span class="small ml-2 label-cor"></span>
                    </div>
                    <div class="list cor-list"></div>
                </div>
            `);
            
            list.forEach(item => {
                // Verifica se TEM estoque para este item
                let temEstoque = this.produto.variacoes.some(v => {
                    return v.atributos[attr]?.id == item.id && parseInt(v.estoque) > 0 && parseFloat(v.preco.valor_venda) > 0;
                });
                
                let imagem = this.produto.fotos_cores[item.id] || ""; 
                let cor_primaria = '';
                let cor_secundaria = '';

                if(imagem !== ''){
                    cor_primaria = `background:url(${cdn_base}/arquivos/${imagem}) center center; background-size: cover;`;
                }else{
                    cor_primaria = `background-color: #${item.primaria};`;
                    cor_secundaria = item.secundaria !== '' ? `<div class="cor_secundaria" style="border-bottom-color: #${item.secundaria}"></div>` : '';
                }

                let btn = $(`
                    <div class="item m-1">
                        <div class="cor_primaria opt" data-attr='${attr}' data-id="${item.id}" data-nome="${item.nome}" style="${cor_primaria}">${cor_secundaria}</div>
                    </div>
                `);

                // SO desabilita se NAO tem estoque
                if(!temEstoque)
                    $('.opt', btn).addClass('sem_estoque');

                div.find('.list').append(btn);
            });
            
        }else if(attr === "tamanho"){
            let attr_nome = this.produto.variacao_nome || 'Tamanho';
            
            div = $(`
                <div class="grupo variacoes" data-attr='${attr}' data-produtoid="${this.produto.id}">
                    <div class="t">${attr_nome}</div>
                    <div class="list"></div>
                </div>
            `);
            
            list.forEach(item => {
                // Verifica se TEM estoque para este item
                const temEstoque = this.produto.variacoes.some(v => {
                    return v.atributos[attr]?.id == item.id && parseInt(v.estoque) > 0 && parseFloat(v.preco.valor_venda) > 0;
                });
                
                const btn = $(`
                    <div class="item m-1 opt" data-attr='${attr}' data-id="${item.id}">${item.nome}</div>
                `);

                // SO desabilita se NAO tem estoque
                if(!temEstoque)
                    btn.addClass('sem_estoque');
    
                div.find('.list').append(btn);
            });
        }

        this.container.find('.estoque').append(div);

        // Evento de clique
        div.on("click", ".opt:not(.sem_estoque)", (e) => {
            const btn = $(e.currentTarget);
            this.selected[attr] = btn.data('id');
            div.find('.opt').removeClass('active');
            btn.addClass('active');

            // ajusta selecao para sempre existir uma combinacao valida
            this.reconcileAfterSelection(attr);
            
            this.updateInfo();
            this.updateAvailability();
        });
    }
    
    // Filtro inteligente
    updateAvailability()
    {
        const $grpCor = this.container.find('.grupo[data-attr="cor"]');
        const $grpTam = this.container.find('.grupo[data-attr="tamanho"]');

        // Se nao ha grupos, nada a fazer
        if (!$grpCor.length && !$grpTam.length) return;

        const $cores = $grpCor.find('.opt');
        const $tamanhos = $grpTam.find('.opt');

        // RESET: remove estados anteriores
        $cores.removeClass('sem_estoque');
        $tamanhos.removeClass('sem_estoque');

        // 1) Marcar cores que nao tem estoque em NENHUM tamanho
        $cores.each((i, el) => {
            const corId = $(el).data('id');
            const temAlgum = this.produto.variacoes.some(v =>
                v.atributos.cor?.id == corId &&
                parseInt(v.estoque) > 0 &&
                parseFloat(v.preco.valor_venda) > 0
            );
            $(el).toggleClass('sem_estoque', !temAlgum);
        });

        // 2) Logica para tamanhos
        if (!$cores.length) {
            // Nao existe cor: marca tamanhos que nao tem estoque em nenhuma variacao
            $tamanhos.each((i, el) => {
                const tamId = $(el).data('id');
                const temAlgum = this.produto.variacoes.some(v =>
                    v.atributos.tamanho?.id == tamId &&
                    parseInt(v.estoque) > 0 &&
                    parseFloat(v.preco.valor_venda) > 0
                );
                $(el).toggleClass('sem_estoque', !temAlgum);
            });
        } else if (this.selected.cor) {
            // Existe cor selecionada: filtra tamanhos por essa cor (one-way)
            $tamanhos.each((i, el) => {
                const tamId = $(el).data('id');
                const temCombo = this.produto.variacoes.some(v =>
                    v.atributos.cor?.id == this.selected.cor &&
                    v.atributos.tamanho?.id == tamId &&
                    parseInt(v.estoque) > 0 &&
                    parseFloat(v.preco.valor_venda) > 0
                );
                $(el).toggleClass('sem_estoque', !temCombo);
            });
        } else {
            // Ha cores, mas nenhuma cor selecionada: marca tamanhos que nao tem estoque em NENHUMA combinacao
            $tamanhos.each((i, el) => {
                const tamId = $(el).data('id');
                const temAlgum = this.produto.variacoes.some(v =>
                    v.atributos.tamanho?.id == tamId &&
                    parseInt(v.estoque) > 0 &&
                    parseFloat(v.preco.valor_venda) > 0
                );
                $(el).toggleClass('sem_estoque', !temAlgum);
            });
        }
    }

    // Garante que sempre exista uma combinacao valida apos um clique
    reconcileAfterSelection(attrChanged){
        const comboValido = this.produto.variacoes.some(v =>
            (!this.selected.cor || v.atributos.cor?.id     == this.selected.cor) &&
            (!this.selected.tamanho || v.atributos.tamanho?.id == this.selected.tamanho) &&
            parseInt(v.estoque) > 0 &&
            parseFloat(v.preco.valor_venda) > 0
        );
        if (comboValido) return;

        if (attrChanged === 'cor' && this.selected.cor){
            // Escolhe o primeiro tamanho disponível para a cor clicada
            const vOk = this.produto.variacoes.find(v =>
                v.atributos.cor?.id == this.selected.cor &&
                parseInt(v.estoque) > 0 &&
                parseFloat(v.preco.valor_venda) > 0 &&
                v.atributos.tamanho?.id
            );
            const novoTam = vOk?.atributos.tamanho?.id || null;
            this.selected.tamanho = novoTam;

            const $grp = this.container.find('.grupo[data-attr="tamanho"]');
            $grp.find('.opt').removeClass('active');
            if (novoTam) $grp.find(`.opt[data-id="${novoTam}"]`).addClass('active');
        } else if (attrChanged === 'tamanho' && this.selected.tamanho){
            // Ou escolhe a primeira cor disponível para o tamanho clicado
            const vOk = this.produto.variacoes.find(v =>
                v.atributos.tamanho?.id == this.selected.tamanho &&
                parseInt(v.estoque) > 0 &&
                parseFloat(v.preco.valor_venda) > 0 &&
                v.atributos.cor?.id
            );
            const novaCor = vOk?.atributos.cor?.id || null;

            const $grp = this.container.find('.grupo[data-attr="cor"]');
            $grp.find('.opt').removeClass('active');
            if (novaCor){
                this.selected.cor = novaCor;
                $grp.find(`.opt[data-id="${novaCor}"]`).addClass('active');
            } else {
                this.selected.cor = null;
            }
        }
    }

    // Atualiza preco e disponibilidade
    updateInfo()
    {
        const match = this.produto.variacoes.find(v => {
            return (!this.selected.cor || v.atributos.cor?.id == this.selected.cor) &&
                (!this.selected.tamanho || v.atributos.tamanho?.id == this.selected.tamanho);
        });

        if (match) {
            const preco = match.preco;
            let str_valor = '';
            const parcelas = this.produto.parcelamentos[preco.valor_venda];
            
            if(!compra_rapida_config.hide_price){
                if(
                    preco.destaque_tipo !== '1'
                    && preco.destaque_valor > 0 && preco.destaque_valor < preco.valor_venda
                    && (
                        (/(boleto)/i.test(parcelas) && preco.destaque_tipo === '2')
                        || (/(pix)/i.test(parcelas) && preco.destaque_tipo === '3')
                    )
                ){
                    let destaque_nome = preco.destaque_tipo === '2' ? "boleto" : "PIX";
                    
                    if(preco.is_promo === '1'){
                        str_valor += `
                            <p class="valor_de">
                                <span>de</span>
                                <span class="vlr mx-1">R$${number_format(preco.valor_de, 2, ',', '.')}</span>
                                <span>por</span>
                                <strong class="valor_por mx-1" style="font-size: 16px; line-height: 20px;">R$${number_format(preco.valor_venda, 2, ',', '.')}</strong>
                                <span>ou</span>
                            </p>`;
                    }else{
                        str_valor += `<span>Por</span><strong class="valor_por mx-1" style="font-size: 16px; line-height: 20px;">R$${number_format(preco.valor_venda, 2, ',', '.')}</strong><span>ou</span>`;
                    }
                    
                    str_valor += `
                        <p class="valor mb-0"><span>R$${number_format(preco.destaque_valor, 2, ',', '.')}</span></p>
                        <p class="mb-3" style="margin-top:-18px;">no ${destaque_nome}</p>
                    `;
                }else{
                    if(preco.is_promo === '1')
                        str_valor += `<p class="valor_de"><span>de</span><span class="vlr mx-1">R$${number_format(preco.valor_de, 2, ',', '.')}</span><span>por</span></p>`;
                    str_valor += `<p class="valor"><span>R$${number_format(preco.valor_venda, 2, ',', '.')}</span></p>`;
                }
            }
            
            if(!compra_rapida_config.hide_installments && parcelas !== '')
                str_valor += `<div class="parcelas">${parcelas}</div>`;
            
            if(this.selected.cor){
                let cor_nome = match.atributos.cor.nome;
                cor_nome = cor_nome.replace('&apos;', '\'');
                this.container.find('.grupo.cores .label-cor').text(cor_nome);
            }
            
            this.container.find('.valores').remove();
            this.container.parents('.options').find('.botoes-acao').remove();
            this.container.parents('.item').data('sku', match.sku);
            
            // insert before .estoque
            $(`
                <div class="valores">
                    ${str_valor}
                </div>
            `).insertBefore($('.estoque', this.container));
            
            // adiciona os botoes de acao
            let input_readonly = preco.multiplo !== "1" ? ' readonly="readonly"' : '';
            let div_input_qtds = compra_rapida_config.hide_input_actions ? `` : `
                <div class="col-4 p-0 mb-0 line_quantidades">
                    <input type="number" aria-label="Quantidade" data-multiplo="${preco.multiplo}" min="${preco.qtd_minima}" max="${match.estoque}" class="quantidade" value="${preco.qtd_minima}"${input_readonly}>
                    <div class="input-actions">
                        <span class="minus"><i class="fa fa-minus"></i></span>
                        <span class="plus"><i class="fa fa-plus"></i></span>
                    </div>
                </div>
            `;
            
            let div_open_button = compra_rapida_config.hide_open_button ? '' : `
                <div class="row mx-0 line_abrir_completo">
                    <div class="col px-0 mb-0">
                        <a href="${this.produto.url}/?sku=${match.sku}" class="block bt-abrir">${compra_rapida_config.button_open_label}</a>
                    </div>
                </div>
            `;
            
            this.container.parents('.options').append(`
                <div class="botoes-acao">
                    <div class="row mb-0 mx-0 line_actions">
                        ${div_input_qtds}
                        <div class="${compra_rapida_config.hide_input_actions ? 'col-12 px-0' : 'col-8 pr-0'} line_adicionar_carrinho">
                            <a href="#" class="bt-comprar mb-0" onclick="return false;">${compra_rapida_config.button_cart_label}</a>
                        </div>
                    </div>
                    ${div_open_button}
                    <a href="" class="bt-close-opcoes-mobile d-flex d-md-none mt-3">fechar opções</a>
                </div>
            `);
        }
    }
}
