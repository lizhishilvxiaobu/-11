	var ul = document.querySelector('ul');
	var wrap = document.querySelector('.wrap');
	// Get utility icons
	var chanzi = document.getElementById('chanzi');
	var bozhong = document.getElementById('bozhong');
	var shoutao = document.getElementById('shoutao');
	var quanshou = document.getElementById('quanshou');
	
	// Move utils to body to avoid scale issues
	document.body.appendChild(document.querySelector('.util'));

	var liArr = ul.children;
	var btns = document.getElementsByTagName('button');
	var none = "img/none.png";
	var seed = "img/seed.png";
	var bud = "img/bud.png";
	var ripe =  "img/ripe.png";
	var flower =  "img/flower.gif";
	var harvest =  "img/harvest.png";
	var timer = null;
    var targetx,targety;
    var leaderx,leadery;
	//状态机 1.播种 2.发芽 3.结果 4.采摘 5.翻地
	var state = 0;// 0: None
	var allLand = [];
	
	// Scale Logic
	function resizeGame() {
		var width = window.innerWidth;
		var height = window.innerHeight;
		var scale = Math.min(width / 1024, height / 768);
		wrap.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
	}
	window.addEventListener('resize', resizeGame);
	resizeGame(); // Init

	for (var i = 0; i < 12; i++) {
		allLand[i] = [];
		allLand[i][0] = 1;//状态 1:Empty
		allLand[i][1] = 30;//时间
	}
	
	// Button Click Handlers
	for (var i = 0; i < btns.length; i++) {
		btns[i].onclick = function(){
			// Stop propagation to prevent immediate triggering on land if overlap
			var val = this.getAttribute('data-action') || this.innerHTML; 
			// Handle cases where innerHTML might contain tags
			if(this.className.indexOf('bo') > -1 || i===0) val = "播种";
			if(this.className.indexOf('shou') > -1 || i===1) val = "采摘";
			if(this.className.indexOf('chan') > -1 || i===2) val = "翻地";
			if(this.className.indexOf('quan') > -1 || i===3) val = "全收";
			
			changeState(val);
		}
	}

	for (var i = 0; i < liArr.length; i++) {
		liArr[i].onclick = function(j){
			return function(){
				changePic(j,this);
			}
		}(i);
	}

	//控制状态进行图片切换
	function changeState(s) {
		console.log("State changed to:", s);
		switch (s) {
			case "播种":
				state = 1;
				utils(state);
				break;
			case "发芽": // Not a button action
				state = 2;
				utils(state);
				break;
			case "结果": // Not a button action
				state = 3;
				utils(state);
				break;
			case "采摘":
				state = 4;
				utils(state);
				break;
			case "翻地":
				state = 5;
				utils(state);
				break;
			case "全收":
				state = 6;
				utils(state);
				// Immediate action for "Harvest All"
				harvestAll();
				break;
			default:
				state = 0;
				utils(0);
				break;
		}
	}

	function harvestAll() {
		for (var i = 0; i < allLand.length; i++) {
			if(allLand[i][0] == 4){ // If mature
				// Trigger harvest logic
				var e = liArr[i];
				e.children[0].src = harvest;
				allLand[i][0] = 5; // Empty/Harvested
				e.children[1].style.display = "block";
				animate(e.children[1], -50); // Move up animation
				// Reset after animation
				setTimeout(function(el){
					el.style.display = 'none';
					el.style.top = '0px';
				}, 1000, e.children[1]);
			}
		}
		// Reset tool after one-time action
		setTimeout(function(){ changeState(""); }, 500);
	}

	//图片切换
	function changePic(imgid,e) {
		switch (state) {
			case 1: //播种
				if (allLand[imgid][0] == 1) {
					//图片切换
					e.children[0].src = seed;
					//设置成长时间
					allLand[imgid][1] = 10; // Faster for demo
					//改变成下一个状态
					allLand[imgid][0] = 2;
					countdown(imgid,e);
				}else {
					console.log("Cannot plant here");
				}
				break;
			case 4: //采摘
				if (allLand[imgid][0] == 4) {
					//图片切换
					e.children[0].src = harvest;
					//改变成下一个状态
					allLand[imgid][0] = 5; // Harvested
					
					// Animation
					var floatImg = e.children[1];
					floatImg.style.display = "block";
					floatImg.style.top = "0px";
					animate(floatImg, -50);
					
					setTimeout(function(){
						floatImg.style.display = 'none';
					}, 1000);

				}else {
					console.log("Not ready to harvest");
				}
				break;
			case 5: //翻地
				if (allLand[imgid][0] == 5 || allLand[imgid][0] == 1) {
					// Clear land
					e.children[0].src = none;
					allLand[imgid][0] = 1; // Back to empty
				}else {
					// Force clear?
					if(confirm("Dig up growing crop?")) {
						e.children[0].src = none;
						allLand[imgid][0] = 1;
					}
				}
				break;
		}
	}

	function countdown(imgid,e){
		if(allLand[imgid][1] > 0){
			var timeLeft = allLand[imgid][1];
			
			// Visual updates
			if(timeLeft > 6){
				e.children[0].src = seed;
				e.children[0].title = 'Sprouting... ' + timeLeft;
			} else if(timeLeft > 3){
				e.children[0].src = bud;
				e.children[0].title = 'Growing... ' + timeLeft;		
			} else {
				e.children[0].src = ripe;
				e.children[0].title = 'Maturing... ' + timeLeft;	
			}
			
			allLand[imgid][1]--;
			
			setTimeout(function(){
				countdown(imgid,e);
			}, 1000);
		}else{
			// Mature
			allLand[imgid][0] = 4;
			e.children[0].title = "Ready to Harvest!";
			e.children[0].src = flower;
		}	
	}

	//工具
	function utils(state){
		hide();
		var activeUtil = null;
		
		if(state == 1) activeUtil = bozhong;
		else if(state == 5) activeUtil = chanzi;
		else if(state == 4) activeUtil = shoutao;
		else if(state == 6) activeUtil = quanshou;
		
		if(activeUtil) {
			activeUtil.style.display = "block";
			activeUtil.style.pointerEvents = "none"; // Ensure clicks pass through to land
			move(activeUtil);
		}
	}

	function hide(){
		bozhong.style.display = "none";
		shoutao.style.display = "none";
		chanzi.style.display = "none";
		quanshou.style.display = "none";
		document.onmousemove = null; // Clear listener
	}

	function move(util){
		document.onmousemove = function(event){
	        event = event || window.event;
	        // Just follow mouse directly since util is in body now
	        util.style.left = event.clientX + 'px';
	        util.style.top = event.clientY + 'px';
		}
	}

  //缓动
  function animate(ele,target) {
    clearInterval(ele.timer);
    ele.timer = setInterval(function () {
        // Simple linear move for demo
		var current = ele.offsetTop;
		var step = -2;
		if(current > target) {
			ele.style.top = (current + step) + "px";
		} else {
			clearInterval(ele.timer);
		}
    }, 20);
}
