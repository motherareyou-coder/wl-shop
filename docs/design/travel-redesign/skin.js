// 对比稿的演示交互（真实实现时由 Vue 接管）：chip 多选、目的地单选并带入表单、
// 提交后展示成功态、锚点滚动后聚焦表单。
(function () {
	function formOf(el) {
		return el.closest('[data-form]');
	}

	// chip：多选
	document.addEventListener('click', function (e) {
		var chip = e.target.closest('.chip');
		if (chip) {
			e.preventDefault();
			chip.classList.toggle('is-selected');
		}
	});

	// 目的地卡：单选，并把地名填进"目的地偏好"
	document.addEventListener('click', function (e) {
		var dest = e.target.closest('.dest');
		if (!dest)
			return;
		e.preventDefault();
		document.querySelectorAll('.dest.is-selected').forEach(function (d) {
			d.classList.remove('is-selected');
		});
		dest.classList.add('is-selected');
		var input = document.querySelector('[data-dest-input]');
		if (!input)
			return;
		input.value = dest.dataset.name || '';
		var form = input.closest('[data-form]');
		if (form)
			form.scrollIntoView({ behavior: 'smooth', block: 'center' });
	});

	// 锚点：滚动到目标后聚焦第一个输入框
	document.addEventListener('click', function (e) {
		var a = e.target.closest('a[href^="#"]');
		if (!a || a.classList.contains('dest'))
			return;
		var target = document.querySelector(a.getAttribute('href'));
		if (!target)
			return;
		e.preventDefault();
		target.scrollIntoView({ behavior: 'smooth', block: 'start' });
		var first = target.querySelector('input:not([type=checkbox])');
		if (first)
			setTimeout(function () {
				first.focus({ preventScroll: true });
			}, 450);
	});

	// 提交：演示成功态
	document.addEventListener('submit', function (e) {
		var form = e.target.closest('[data-form]');
		if (!form)
			return;
		e.preventDefault();
		form.classList.add('is-done');
		form.scrollIntoView({ behavior: 'smooth', block: 'center' });
	});
})();
