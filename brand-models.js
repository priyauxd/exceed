/* Brands the lead, its proposals and the proposal builder can quote besides EXEED, by company code.
 * The first brand of a company is preselected. Edit this file to change models, trims or prices.
 * Pictures: official MHERO (mhero.ae) and VOYAH (voyah.no, voyah.ch) sites.
 * Prices are sample amounts until the price lists are available (shown in the company's currency). */
(function () {
  var M = 'assets/mhero/', V = 'assets/voyah/';
  window.COMPANY_BRANDS = { '6681': ['MHERO', 'VOYAH'], '6686': ['MHERO'], '6691': ['VOYAH', 'MHERO'] };
  window.BRAND_MODELS = {
    MHERO: [
      { id:'mhero1', body:'SUV', name:'MHERO I', cls:'Range-extender off-road SUV', price:599900, priceTo:599900,
        trims:[{ id:'m1', name:'Standard', engine:'4WD', range:'825 km', power:'804 hp', price:599900, priceTo:599900 }],
        ext:[{ id:'black', name:'Black', hex:'#17181b', img:M+'mhero-1-black.png' }, { id:'green', name:'Gray Green', hex:'#6f7a72', img:M+'mhero-1-green.png' }],
        int:[{ id:'black', name:'Black', hex:'#2c2c30', img:M+'mhero-1-int-black.jpg' }] },
      { id:'mhero2', body:'SUV', name:'MHERO II', cls:'Plug-in hybrid off-road SUV', price:299900, priceTo:339900,
        trims:[{ id:'terrain', name:'Terrain', engine:'4WD', range:'1,300 km', power:'677 hp', price:299900, priceTo:299900 },
               { id:'prime', name:'Prime', engine:'4WD', range:'1,300 km', power:'677 hp', price:339900, priceTo:339900 }],
        ext:[{ id:'white', name:'Clouds White', hex:'#eceff2', img:M+'mhero-2-white.png' }, { id:'olive', name:'Olive Green', hex:'#3d4434', img:M+'mhero-2-olive.png' }],
        int:[{ id:'brown', name:'Brown', hex:'#9a6a45', img:M+'mhero-2-int-brown.jpg' }] }
    ],
    VOYAH: [
      { id:'free', body:'SUV', name:'VOYAH Free', cls:'Premium SUV', price:179900, priceTo:179900,
        trims:[{ id:'awd', name:'AWD', engine:'AWD', range:'500 km', power:'489 hp', price:179900, priceTo:179900 }],
        ext:[{ id:'blue', name:'Cloud Blue', hex:'#7fa3b8', img:V+'free-blue.png' }, { id:'black', name:'Black', hex:'#17181b', img:V+'free-black.png' }],
        int:[{ id:'blue', name:'Blue & Black', hex:'#27344f', img:V+'free-int-blue.jpg' }, { id:'black', name:'Black', hex:'#2c2c30', img:V+'free-int-black.jpg' }] },
      { id:'dream', body:'MPV', name:'VOYAH Dream', cls:'Luxury 7-seat MPV', price:279900, priceTo:279900,
        trims:[{ id:'awd', name:'AWD', engine:'AWD', range:'480 km', power:'436 hp', price:279900, priceTo:279900 }],
        ext:[{ id:'purple', name:'Purple', hex:'#2c2240', img:V+'dream-purple.png' }],
        int:[{ id:'beige', name:'Beige', hex:'#d8cfc0', img:V+'dream-int-beige.jpg' }, { id:'brown', name:'Brown & Black', hex:'#8a5a33', img:V+'dream-int-brown.jpg' }] },
      { id:'courage', body:'SUV', name:'VOYAH Courage', cls:'Fully electric SUV', price:159900, priceTo:159900,
        trims:[{ id:'awd', name:'AWD', engine:'AWD', range:'440 km', power:'435 hp', price:159900, priceTo:159900 }],
        ext:[{ id:'white', name:'Moonlight White', hex:'#eceff2', img:V+'courage-moonlight-white.png' }, { id:'gray', name:'Nebula Gray', hex:'#a9adb0', img:V+'courage-nebula-gray.png' },
             { id:'black', name:'Night Black', hex:'#17181b', img:V+'courage-night-black.png' }, { id:'blue', name:'Azure Blue', hex:'#5b9cc9', img:V+'courage-azure-blue.png' },
             { id:'green', name:'Mambo Green', hex:'#b3cfa2', img:V+'courage-mambo-green.png' }, { id:'pink', name:'Storm Pink', hex:'#d3b4b2', img:V+'courage-storm-pink.png' }],
        int:[{ id:'gray', name:'White & Gray', hex:'#b9bcc0', img:V+'courage-int-gray.jpg' }, { id:'blue', name:'Gradient Blue', hex:'#8fb4d4', img:V+'courage-int-blue.jpg' }, { id:'black', name:'Blue & Black', hex:'#27344f', img:V+'courage-int-black.jpg' }] }
    ]
  };
})();
