
document.addEventListener('DOMContentLoaded', () => {

    const swiperElement = document.querySelector('.mySwiper');
    
    if (swiperElement) {
        new Swiper(".mySwiper", {
            slidesPerView: 1, 
            spaceBetween: 30,
            loop: true,
            centeredSlides: true,
            autoplay: {
                delay: 5000,
                disableOnInteraction: false,
            },
            pagination: {
                el: ".swiper-pagination",
                clickable: true,
            },
            navigation: {
                nextEl: ".swiper-button-next",
                prevEl: ".swiper-button-prev",
            },
            effect: 'slide', 
        });
    };
});

class OrderModal {
    constructor () {
        this.orderBtn= document.querySelector('.order-btn');
        if (!this.orderBtn) return;
        this.closeBtn= document.querySelector('.close-btn');
        this.modal=document.querySelector('.modal-container');
        this.fullInput= document.querySelector('#name');
        this.numberInput= document.querySelector('#phone');
        this.addressInput= document.querySelector('#address');
        this.modalText = document.querySelector('.modal-text');

        this.init();
    };

    init() {
        this.openModal();
        this.closeModal();
    };

    openModal() {
        this.orderBtn.addEventListener('click',(e)=>{
        e.preventDefault();

        if (this.fullInput.value === '' || this.numberInput.value === '' || this.addressInput.value === '') {
            alert("You must fill in all fields.");
            return;
        } else {
            this.modal.classList.add('active');
    
            this.modalText.innerHTML=`
                <p>Your order has been successfully placed.</p><br/>
                <p>${this.fullInput.value}</p>
                <p>${this.numberInput.value}</p>
                <p>${this.addressInput.value}</p>
            `;
        };
    });
    };

    closeModal() {
        this.closeBtn.addEventListener('click',()=>{
        this.modal.classList.remove('active');
        this.fullInput.value='';
        this.numberInput.value='';
        this.addressInput.value='';
    }); 
    };
};

    const modalDisplay= new OrderModal();



class Cart {
    constructor(furnitureStorage='furniture_key'){
        this.furnitureStorage= furnitureStorage;
        this.items=this.getProducts();
    };

    getProducts() {
    return JSON.parse(localStorage.getItem(this.furnitureStorage)) || [];
    };

    saveProducts() {
        localStorage.setItem(this.furnitureStorage, JSON.stringify(this.items));
    };

    addProducts(quantity,product) {
        const exist= this.items.find(i=> i.id === product.id);

        if(exist) {
            exist.quantity+=quantity;
        } else {
            this.items.push({ ...product, quantity });
        };
        this.saveProducts();
    };

    cartScore() {
    return  this.items.reduce((sum,item)=> sum+item.quantity,0)
    };

    totalScore(){
        return  this.items.reduce((sum,item)=> sum+item.quantity * item.price,0)
    };

    removeProducts(id) {
        this.items=this.items.filter(i=> i.id !== id);
        this.saveProducts();
    };
};

class UI {
    constructor() {
        this.cartCount=document.querySelectorAll('.js-cart-count');
        this.productGrid= document.querySelector('.product-grid-container');
        this.cartList=document.querySelector(".cart-list");
        this.totalPrice=document.querySelector(".total-price");
        this.summaryPrice=document.querySelector('.delivery-price');
    };
       
    displayProducts(products) {
        if (!this.productGrid) return;

        this.productGrid.innerHTML=products.map(product=>`
            <div class="products-holder">
                <img src="${product.photo}" alt="${product.name}">
                <h2 class="p-name">${product.name}</h2>
                <p>${product.price} $</p>
                <div class="btn-holder">
                    <select class="quantity-select" data-qty="${product.id}">
                        ${[1,2,3,4,5,6,7,8,9,10].map(i=>
                            `<option value="${i}">${i}</option>`
                        ).join('')}
                    </select>
                    <button class="custom-btn" data-add="${product.id}">Add to cart</button>
                </div>
            </div>
            `).join('');
    };

    displayCart(items,cart) {

        if (!this.cartList) return;

        if (!items.length) {
            this.cartList.innerHTML = `<p>Your cart is empty.</p>`;
            this.totalPrice.textContent=`0`;
            return;
        };
            this.cartList.innerHTML=items.map(item=>`
            <div class="cart-item">
                <img src="${item.photo}" alt="${item.name}">
                <div class="content-holder">
                    <h2>${item.name}</h2>
                    <p>${item.quantity} * ${item.price} $</p>
                    <button class="custom-btn" data-remove="${item.id}">remove</button>
                </div>
            </div>
                `).join('');
        

        const delivery= Number(this.summaryPrice.textContent);
        const subtotal= cart.totalScore() + delivery;
        this.totalPrice.textContent=subtotal.toFixed(2);
};

    updateBadge(cart) {
        if(!this.cartCount.length) return;

        const count= cart.cartScore();

        this.cartCount.forEach(badge=>{
            badge.textContent=count;
        });
    };
};

class Shop {
    constructor() {
        this.cart = new Cart();
        this.ui = new UI();
        this.products=[];
    };

   async start () {
    try {
        const res= await fetch("/js/products.json");
        this.products= await res.json();

        this.ui.displayProducts(this.products);
        this.ui.displayCart(this.cart.items, this.cart);
        this.ui.updateBadge(this.cart)

        this.setupEvent();

    } catch (err) {
        alert('Please try again.')
    };
    };

    setupEvent() {
        document.body.addEventListener("click",(e)=> {
        const add= e.target.dataset.add;
        const remove= e.target.dataset.remove;

        if(add) this.eventAdd(+add);
        if(remove) this.eventRemove(+remove);
        });

        const searchInput = document.querySelector('#search-bar');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const text = e.target.value.toLowerCase().trim();

                const filtered = this.products.filter(p => 
                    p.name.toLowerCase().includes(text));

                this.ui.displayProducts(filtered);
            });
    }
        
    };

 eventAdd(id) {
    const qtySelect = document.querySelector(`[data-qty="${id}"]`);
    const quantity = Number(qtySelect.value);
    const product = this.products.find(p => p.id === id);

    if (product) {
        this.cart.addProducts(quantity, product);
        this.ui.updateBadge(this.cart);
        this.ui.displayCart(this.cart.items, this.cart);
    };
};

    eventRemove(id) {
        this.cart.removeProducts(id);
        this.ui.displayCart(this.cart.items, this.cart);
        this.ui.updateBadge(this.cart)
    };

};

document.addEventListener('DOMContentLoaded',() => {
    const shop = new Shop();
    shop.start();
});