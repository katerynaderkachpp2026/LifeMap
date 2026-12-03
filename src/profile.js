// Панель вибору профілю (SP2-04)
function renderProfileBar(data, onSwitch) {
  const select = document.getElementById("profileSelect");
  select.innerHTML = "";
  data.profiles.forEach(p => {
    const option = document.createElement("option");
    option.value = p.name;
    option.textContent = p.name;
    option.selected = p.name === data.current;
    select.appendChild(option);
  });
  select.onchange = () => onSwitch(select.value);
}

function setStatus(text) {
  document.getElementById("status").textContent = text;
}
