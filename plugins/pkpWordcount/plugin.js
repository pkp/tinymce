/**
 * @file plugins/pkpWordcount/plugin.js
 *
 * Copyright (c) 2014-2026 Simon Fraser University
 * Copyright (c) 2000-2026 John Willinsky
 * Distributed under the GNU GPL v3. For full terms see the file docs/COPYING.
 *
 * @brief TinyMCE PKP wordcount plugin: shows "Words: N" in the editor's status
 *  bar, in red once the count passes the textarea's wordCount attribute.
 *  TinyMCE 5+ has no API to add a label to the status bar, so the label is
 *  added to the status bar's markup when the editor is initialized.
 */

tinymce.PluginManager.add('pkpwordcount', function (editor, url) {

	var label = null;

	function getCount() {
		var wordcount = 0;
		var text = editor.getContent({ format: 'text' });
		if (text != '') {
			var words = text.match(/\S+/g);
			if (words != null) {
				wordcount = words.length;
			}
		}
		return wordcount;
	}

	function update() {
		if (!label) {
			return;
		}
		var wordcount = getCount();
		var target = $('#' +
				$.pkp.classes.Helper.escapeJQuerySelector(editor.id));
		label.textContent = editor.translate(['Words: {0}', wordcount]);
		if (wordcount > target.attr('wordCount')) {
			label.classList.add('maxReached');
		} else {
			label.classList.remove('maxReached');
		}
	}

	editor.on('init', function () {
		var cssURL = url + '/styles/editor.css';
		var cssLink = editor.dom.create('link', {
			rel: 'stylesheet',
			href: cssURL
		});
		document.getElementsByTagName('head')[0].appendChild(cssLink);

		var container = editor.getContainer();
		var statusbar = container &&
				container.querySelector('.tox-statusbar__text-container');
		if (!statusbar) {
			return;
		}
		label = document.createElement('div');
		label.className = 'pkpwordcount';
		label.setAttribute('aria-live', 'polite');
		if (editor.mode.isReadOnly()) {
			label.classList.add('disabled');
		}
		statusbar.insertBefore(label, statusbar.firstChild);
		update();

		editor.on('SetContent BeforeAddUndo keyup', update);
	});

	return {
		getMetadata: function () {
			return {
				name: 'PKP Word Count'
			};
		}
	};
});
