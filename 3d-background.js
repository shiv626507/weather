(() => {
  const canvas = document.getElementById('bgCanvas');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({canvas: canvas, alpha: true});
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0); // transparent background

  camera.position.z = 5;

  // Clear previous objects
  function clearScene() {
    while(scene.children.length > 0){ 
      scene.remove(scene.children[0]); 
    }
  }

  // Create sunny background (rotating sun)
  function createSunnyBackground() {
    clearScene();
    const geometry = new THREE.SphereGeometry(1.5, 32, 32);
    const material = new THREE.MeshBasicMaterial({color: 0xffcc00});
    const sun = new THREE.Mesh(geometry, material);
    scene.add(sun);

    function animate() {
      requestAnimationFrame(animate);
      sun.rotation.y += 0.01;
      renderer.render(scene, camera);
    }
    animate();
  }

  // Create rainy background (falling raindrops)
  function createRainyBackground() {
    clearScene();
    const raindrops = [];
    const raindropCount = 200;
    const geometry = new THREE.SphereGeometry(0.02, 8, 8);
    const material = new THREE.MeshBasicMaterial({color: 0x3399ff});

    for(let i=0; i<raindropCount; i++){
      const drop = new THREE.Mesh(geometry, material);
      drop.position.set(
        (Math.random() - 0.5) * 10,
        Math.random() * 10,
        (Math.random() - 0.5) * 10
      );
      scene.add(drop);
      raindrops.push(drop);
    }

    function animate() {
      requestAnimationFrame(animate);
      raindrops.forEach(drop => {
        drop.position.y -= 0.1;
        if(drop.position.y < -5){
          drop.position.y = 5;
          drop.position.x = (Math.random() - 0.5) * 10;
          drop.position.z = (Math.random() - 0.5) * 10;
        }
      });
      renderer.render(scene, camera);
    }
    animate();
  }

  // Create hot background (rotating orange sphere with heat waves)
  function createHotBackground() {
    clearScene();
    const geometry = new THREE.SphereGeometry(1.5, 32, 32);
    const material = new THREE.MeshBasicMaterial({color: 0xff6600});
    const sun = new THREE.Mesh(geometry, material);
    scene.add(sun);

    // Heat waves using transparent planes
    const waveMaterial = new THREE.MeshBasicMaterial({color: 0xff3300, transparent: true, opacity: 0.3});
    for(let i=0; i<5; i++){
      const waveGeometry = new THREE.PlaneGeometry(3, 0.2);
      const wave = new THREE.Mesh(waveGeometry, waveMaterial);
      wave.position.set(0, (i-2)*0.5, 1);
      scene.add(wave);
    }

    function animate() {
      requestAnimationFrame(animate);
      sun.rotation.y += 0.01;
      scene.children.forEach(child => {
        if(child.geometry.type === 'PlaneGeometry'){
          child.position.x = Math.sin(Date.now() * 0.002 + child.position.y) * 0.5;
        }
      });
      renderer.render(scene, camera);
    }
    animate();
  }

  // Default background (rotating wireframe cube)
  function createDefaultBackground() {
    clearScene();
    const geometry = new THREE.BoxGeometry(2, 2, 2);
    const material = new THREE.MeshBasicMaterial({color: 0x667eea, wireframe: true});
    const cube = new THREE.Mesh(geometry, material);
    scene.add(cube);

    function animate() {
      requestAnimationFrame(animate);
      cube.rotation.x += 0.005;
      cube.rotation.y += 0.01;
      renderer.render(scene, camera);
    }
    animate();
  }

  // Expose function to update background based on weather condition
  window.updateWeatherBackground = function(condition) {
    condition = condition.toLowerCase();
    if(condition.includes('rain')){
      createRainyBackground();
    } else if(condition.includes('clear') || condition.includes('sun')){
      createSunnyBackground();
    } else if(condition.includes('hot') || condition.includes('heat')){
      createHotBackground();
    } else {
      createDefaultBackground();
    }
  };

  // Initialize with default background
  createDefaultBackground();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
