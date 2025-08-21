let scene, camera, renderer, material, mesh, spaceship;
let uniforms;
const targetPosition = new THREE.Vector2();

function init() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    renderer = new THREE.WebGLRenderer({
        canvas: document.getElementById("bg-canvas"),
        antialias: true,
    });
    renderer.setSize(window.innerWidth, window.innerHeight);

    const geometry = new THREE.PlaneGeometry(2, 2);
    uniforms = {
        u_time: { value: 1.0 },
        u_resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        u_mouse: { value: new THREE.Vector2() }
    };
    material = new THREE.ShaderMaterial({
        uniforms: uniforms,
        vertexShader: document.getElementById('vertexShader').textContent,
        fragmentShader: document.getElementById('fragmentShader').textContent
    });
    mesh = new THREE.Mesh(geometry, material);
    mesh.position.z = -5;
    scene.add(mesh);

    createSpaceship();

    window.addEventListener("resize", onWindowResize, false);
    document.addEventListener('mousemove', onMouseMove, false);

    animate();
}

function createSpaceship() {
    spaceship = new THREE.Group();

    const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xB8860B, metalness: 0.9, roughness: 0.3 });
    const wingMaterial = new THREE.MeshStandardMaterial({ color: 0xDAA520, metalness: 0.9, roughness: 0.3 });

    const bodyGeometry = new THREE.ConeGeometry(0.2, 1, 16);
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.rotation.x = Math.PI / 2;
    spaceship.add(body);

    const wingGeometry = new THREE.BoxGeometry(1.2, 0.08, 0.4);
    const leftWing = new THREE.Mesh(wingGeometry, wingMaterial);
    leftWing.position.set(-0.5, 0, 0.15);
    spaceship.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeometry, wingMaterial);
    rightWing.position.set(0.5, 0, 0.15);
    spaceship.add(rightWing);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    spaceship.scale.set(0.8, 0.8, 0.8);
    scene.add(spaceship);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    uniforms.u_resolution.value.set(window.innerWidth, window.innerHeight);
}

function onMouseMove(event) {
    uniforms.u_mouse.value.x = (event.clientX / window.innerWidth) * 2 - 1;
    uniforms.u_mouse.value.y = -(event.clientY / window.innerHeight) * 2 + 1;

    let vector = new THREE.Vector3(uniforms.u_mouse.value.x, uniforms.u_mouse.value.y, 0.5);
    vector.unproject(camera);
    let dir = vector.sub(camera.position).normalize();
    let distance = -camera.position.z / dir.z;
    let pos = camera.position.clone().add(dir.multiplyScalar(distance));
    targetPosition.x = pos.x;
    targetPosition.y = pos.y;
}

const clock = new THREE.Clock();
function animate() {
    uniforms.u_time.value = clock.getElapsedTime();

    if (spaceship) {
        spaceship.position.x += (targetPosition.x - spaceship.position.x) * 0.05;
        spaceship.position.y += (targetPosition.y - spaceship.position.y) * 0.05;

        spaceship.rotation.z = -(targetPosition.x - spaceship.position.x) * 0.1;
        spaceship.rotation.y = (targetPosition.x - spaceship.position.x) * 0.05;
        spaceship.rotation.x = -(targetPosition.y - spaceship.position.y) * 0.1;
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}

init();
