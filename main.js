const buttonElement = document.getElementById("button");
const inputTextElement = document.getElementById("input-text");
const textContainerElement = document.getElementById("symbols-container");
let selectedItems = [];

buttonElement.addEventListener("click", () => {
	const inputText = inputTextElement.value.split(' ').join('');
	textContainerElement.innerHTML = "";

	[...inputText].forEach((symbol, index) => {
		const item = document.createElement("li");
		item.innerText = symbol;
		item.className = "symbol";

		const row = Math.floor(index / 8);
		const col = index % 8;
		item.style.left = `${col * 35}px`;
		item.style.top = `${row * 40}px`;

		item.addEventListener('mousedown', (e) => {
			if (e.ctrlKey) {
				if (selectedItems.includes(item)) {
					item.classList.remove("selected");
					selectedItems = selectedItems.filter(i => i !== item);
				} else {
					item.classList.add("selected");
					selectedItems.push(item);
				}
				return;
			}

			if (!selectedItems.includes(item)) {
				selectedItems = [item];
			}

			const itemsHolderCoordinate = textContainerElement.getBoundingClientRect();

			const itemsCoordinates = selectedItems.map(el => {
				return {
					element: el,
					initialX: e.clientX - el.getBoundingClientRect().left,
					initialY: e.clientY - el.getBoundingClientRect().top,
					startX: el.style.left,
					startY: el.style.top
				};
			});

			const itemMove = (moveEvent) => {
				itemsCoordinates.forEach(data => {
					let currentX = moveEvent.clientX - itemsHolderCoordinate.left - data.initialX;
					let currentY = moveEvent.clientY - itemsHolderCoordinate.top - data.initialY;

					data.element.style.left = `${currentX}px`;
					data.element.style.top = `${currentY}px`;
				});
			};

			const itemSet = () => {
				document.removeEventListener('mousemove', itemMove);
				document.removeEventListener('mouseup', itemSet);

				const allSymbols = document.querySelectorAll('.symbol');
				allSymbols.forEach((otherItem) => {
					if (selectedItems.includes(otherItem)) return;

					if (isOverlapping(item, otherItem)) {
						const targetX = otherItem.style.left;
						const targetY = otherItem.style.top;

						const currentItemData = itemsCoordinates.find(d => d.element === item);

						otherItem.style.left = currentItemData.startX;
						otherItem.style.top = currentItemData.startY;

						item.style.left = targetX;
						item.style.top = targetY;
					}
				});

				selectedItems.forEach(el => el.classList.remove('selected'));
				selectedItems = [];
			};

			document.addEventListener('mousemove', itemMove);
			document.addEventListener('mouseup', itemSet);
		});

		textContainerElement.appendChild(item);
	});
});

function isOverlapping(item1, item2) {
	const item1Coordinates = item1.getBoundingClientRect();
	const item2Coordinates = item2.getBoundingClientRect();

	return !(item1Coordinates.right < item2Coordinates.left ||
		item1Coordinates.left > item2Coordinates.right ||
		item1Coordinates.bottom < item2Coordinates.top ||
		item1Coordinates.top > item2Coordinates.bottom
	);
}

function initRectangleSelection() {
	const selectionRectangle = document.querySelector(".rectangle-selection");
	let isMouseDown = false;
	let startX = 0;
	let startY = 0;

	function onMouseDown(e) {
		if (e.target.classList.contains('symbol')) return;

		isMouseDown = true;
		startX = e.clientX;
		startY = e.clientY;

		selectedItems.forEach(el => el.classList.remove('selected'));
		selectedItems = [];

		selectionRectangle.style.left = `${startX}px`;
		selectionRectangle.style.top = `${startY + window.scrollY}px`;
		selectionRectangle.style.width = `0px`;
		selectionRectangle.style.height = `0px`;
		selectionRectangle.style.opacity = 1;
	}

	function onMouseMove(e) {
		if (!isMouseDown) return;

		const currentX = e.clientX;
		const currentY = e.clientY;

		const left = Math.min(startX, currentX);
		const top = Math.min(startY, currentY);
		const width = Math.abs(currentX - startX);
		const height = Math.abs(currentY - startY);

		selectionRectangle.style.left = `${left}px`;
		selectionRectangle.style.top = `${top + window.scrollY}px`;
		selectionRectangle.style.width = `${width}px`;
		selectionRectangle.style.height = `${height}px`;

		const allSymbols = document.querySelectorAll('.symbol');
		const rectangle = {
			left: left,
			top: top,
			right: left + width,
			bottom: top + height
		};

		allSymbols.forEach(symbol => {
			const symbolCoordinates = symbol.getBoundingClientRect();

			const isInside = !(
				symbolCoordinates.right < rectangle.left ||
				symbolCoordinates.left > rectangle.right ||
				symbolCoordinates.bottom < rectangle.top ||
				symbolCoordinates.top > rectangle.bottom
			);

			if (isInside) {
				if (!selectedItems.includes(symbol)) {
					symbol.classList.add("selected");
					selectedItems.push(symbol);
				}
			} else {
				symbol.classList.remove("selected");
				selectedItems = selectedItems.filter(i => i !== symbol);
			}
		});
	}

	function onMouseUp() {
		isMouseDown = false;
		selectionRectangle.style.opacity = 0;
	}

	document.addEventListener("mousedown", onMouseDown);
	document.addEventListener("mousemove", onMouseMove);
	document.addEventListener("mouseup", onMouseUp);
}

initRectangleSelection();