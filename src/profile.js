// Панель вибору профілю (SP2-04)
function renderProfileBar(data, onSwitch) {
  const select = document.getElementById("profileSelect");
  select.innerHTML = "";
  data.profiles.forEach(p => {
    const option = document.createElement("option");
    option.value = p.name;
    option.textContent = p.name + " (" + p.tags.length + ")";
    option.selected = p.name === data.current;
    select.appendChild(option);
  });
  select.onchange = () => onSwitch(select.value);
  document.getElementById("deleteProfile").disabled = data.profiles.length <= 1;
  const info = document.getElementById("profileInfo");
  info.textContent = "Збережено інтересів у профілі «" + data.current + "»: " + currentProfile(data).tags.length;
}

function setStatus(text) {
  document.getElementById("status").textContent = text;
}
