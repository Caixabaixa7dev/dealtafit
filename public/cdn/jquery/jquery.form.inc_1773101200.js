function loadEditor(element){
	let $items = $(element).find('.ckeditor-mini, .ck-editor, .ckeditor-small, .tinymce-code');

    const example_image_upload_handler = (blobInfo, progress) => new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.withCredentials = false;
        xhr.open('POST', '../../wconfig/tinymce.php');

        xhr.upload.onprogress = (e) => {
            progress(e.loaded / e.total * 100);
        };

        xhr.onload = () => {
            if (xhr.status === 403) {
                reject({ message: 'HTTP Error: ' + xhr.status, remove: true });
                return;
            }

            if (xhr.status < 200 || xhr.status >= 300) {
                reject('HTTP Error: ' + xhr.status);
                return;
            }

            const json = JSON.parse(xhr.responseText);

            if (!json || typeof json.location != 'string') {
                reject('Invalid JSON: ' + xhr.responseText);
                return;
            }

            resolve(json.location);
        };

        xhr.onerror = () => {
            reject('Image upload failed due to a XHR Transport error. Code: ' + xhr.status);
        };

        const formData = new FormData();
        formData.append('file', blobInfo.blob(), blobInfo.filename());

        xhr.send(formData);
    });
    
    if($items.length >= 1){
        $items.each(function(index, element) {
            let classe = 'ck-editor';
            let toolbar = 'styles fontfamily fontsize | forecolor backcolor | bold italic alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | image table link';
            let plugins = 'autoresize advlist autolink link image table lists advlist charmap preview autolink pagebreak';
            let extended_valid_elements = '';
            
            if($(element).hasClass('ckeditor-mini') || $(element).hasClass('ckeditor-small')){
                classe = 'ckeditor-mini';
                toolbar = 'forecolor backcolor | bold italic alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link hr pagebreak';
                plugins = 'autoresize advlist autolink link lists advlist charmap preview autolink pagebreak';
            }else if($(element).hasClass('tinymce-code')){
                classe = 'tinymce-code';
                toolbar = 'code styles fontfamily fontsize | forecolor backcolor | bold italic alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | image table link';
                plugins = 'autoresize advlist autolink link image table lists advlist charmap preview autolink pagebreak code';
                extended_valid_elements = 'script[type|charset],i[class]';
            }
            
            tinymce.init({
                selector: '.'+classe,
                language: 'pt_BR',
                content_security_policy: "default-src 'self' *.sistemawbuy.com.br *.cloudfront.net; style-src 'self' 'unsafe-inline' *.sistemawbuy.com.br *.cloudfront.net; connect-src 'self' *.sistemawbuy.com.br *.cloudfront.net; img-src * data: blob:",
                referrer_policy: 'origin',
                content_css_cors: true,
                plugins: plugins,
                toolbar_sticky: false,
                resize: true,
                min_height: 300,
                max_height: 600,
                extended_valid_elements: extended_valid_elements,
                valid_children : '+body[style]',
                menu: {
                    file: { title: 'File', items: '' },
                    view: { title: 'View', items: 'preview' },
                    insert: { title: 'Insert', items: 'image link inserttable hr pagebreak' },
                },
                font_size_formats: '8px 10px 12px 14px 16px 18px 24px 36px 48px 56px',
                font_size_input_default_unit: 'px',
                toolbar: toolbar,
                a11y_advanced_options: true,
                promotion: false,
                images_file_types: 'jpg,jpeg,png,gif',
                file_picker_types: 'image',
                resize_img_proportional: true,
                paste_block_drop: false,
                paste_as_text: true,
                statusbar: false,
                images_upload_handler: example_image_upload_handler,
                protect: [
                    /\<\/?(if|endif)\>/g,  // Protect <if> & </endif>
                    /\<xsl\:[^>]+\>/g,  // Protect <xsl:...>
                    /<\?php.*?\?>/g  // Protect php code
                ],
                font_family_formats: 'Andale Mono=andale mono,times; Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Lucida Sans Unicode=Lucida Sans Unicode,Lucida Grande,sans-serif; Roboto=roboto,sans-serif; Symbol=symbol; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva; Webdings=webdings; Wingdings=wingdings,zapf dingbats',
                setup: (editor) => {
                    editor.on('focusout', (e) => {
                        editor.save();
                    });
                }
            });
            
            setTimeout(function(){
                $(document).find('.tox-promotion, .tox-statusbar__branding').remove();
                $(document).find('.tox-editor-header').removeClass('tox-editor-dock-fadeout');
            }, 300);
        });
    }

    document.addEventListener('focusin', (e) => {
        if (e.target.closest(".tox-tinymce, .tox-tinymce-aux, .moxman-window, .tam-assetmanager-root") !== null) {
            e.stopImmediatePropagation();
        }
    });
}

function updateCKEditor(el, content = '') 
{
    const id = $(el).attr('id');
    const editor = tinymce.get(id);
    editor.setContent(content);
    editor.focus();
}

function copyContentCKEditor(name_el_origem, name_el_destino)
{
    const id_origem = $(name_el_origem).attr('id');
    const editor_origem = tinymce.get(id_origem);
    const content = editor_origem.getContent();

    const id_destino = $(name_el_destino).attr('id');
    const editor_destino = tinymce.get(id_destino);

    editor_destino.setContent(content);
    editor_destino.focus();
}

function tinyMCEContent(el_origem)
{
    const id_origem = $(el_origem).attr('id');
    const editor_origem = tinymce.get(id_origem);
    return editor_origem.getContent();
}

function startFormInc(cke = false){
	let bar = $('.loader-bar .bar');
	let percent = $('.loader-bar .percent');
	let form = 'form.validate, form.post';
	let txt_botao;
	let txt_botao_external;
	let response;
	let hide_response;
	let this_form;
	
	$(form).submit(function(){
		this_form = $(this);
		txt_botao = $(this_form).find('[type=submit]').html();
	}).ajaxForm({
		beforeSend: function() {
			$('.loader-bar').show();			
			var percentVal = '0%';
			bar.width(percentVal);
			percent.html(percentVal);
			$(this_form).find('[type=submit]').attr('disabled', 'disabled').html('<i class="fa fa-spinner fa-spin"></i>');
			
			if($('button.bt-external, button.btn-external:last').is(':visible')){
				txt_botao_external = $('button.bt-external, button.btn-external:last').html();
				$('button.bt-external, button.btn-external:last').attr('disabled', 'disabled').html('<i class="fa fa-spinner fa-spin"></i>');
			}
		},
		uploadProgress: function(event, position, total, percentComplete){
			var percentVal = percentComplete + '%';
			bar.width(percentVal);
			percent.html(percentVal);
		},
		complete: function(xhr){
			response = $(this_form).attr('data-response') || '#response';
			hide_response = $(this_form).attr('data-hideresponse') == "0" ? false : true;
			
			let res = $('script', '<div>'+xhr.responseText+'</div>').remove();
			
			if(hide_response && (res.length == 0 || res.text() != ''))
				openResponse(response, xhr.responseText);
			else
				$(response).html(xhr.responseText);
			
			let callback = $(this_form).attr('data-callback') || null;
			
			$('.loader-bar').hide('fast');
			$(this_form).find('[type=submit]').removeAttr('disabled').html(txt_botao);
			
			if($('button.bt-external, button.btn-external:last').is(':visible'))
				$('button.bt-external, button.btn-external:last').removeAttr('disabled').html(txt_botao_external);
			
			if($('.table.posicionamento').length >= 1)
				$('.posicionamento').trigger('sortchange');
			
			if(typeof window[callback] === 'function'){
				window[callback](xhr.responseText);
			}
		}
	});
}
