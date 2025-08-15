// Mood Mirror — script.js

const moods = {
  happy: {
    color: getComputedStyle(document.documentElement).getPropertyValue('--bg-happy').trim() || '#fff8b5',
    defaultQuote: "Keep smiling, it makes people wonder what you're up to."
  },
  sad: {
    color: getComputedStyle(document.documentElement).getPropertyValue('--bg-sad').trim() || '#d9eefb',
    defaultQuote: "It's okay to feel not okay."
  },
  angry: {
    color: getComputedStyle(document.documentElement).getPropertyValue('--bg-angry').trim() || '#ffd6d6',
    defaultQuote: "Take a deep breath and let it go."
  },
  tired: {
    color: getComputedStyle(document.documentElement).getPropertyValue('--bg-tired').trim() || '#e9e9ec',
    defaultQuote: "Rest if you must, but don’t quit."
  },
  excited: {
    color: getComputedStyle(document.documentElement).getPropertyValue('--bg-excited').trim() || '#e9d9ff',
    defaultQuote: "Let your excitement be louder than your fears."
  }
};

const STORAGE_KEY = 'mood-mirror-custom-quotes';
const LAST_MOOD_KEY = 'mood-mirror-last-mood';

// UI Elements
const moodButtons = document.getElementById('moodButtons');
const display = document.getElementById('display');
const currentMoodEl = document.getElementById('currentMood');
const currentQuoteEl = document.getElementById('currentQuote');
const customQuoteBtn = document.getElementById('customQuoteBtn');
const resetBtn = document.getElementById('resetBtn');

// Load custom quotes from storage (object keyed by mood)
function loadCustomQuotes(){
  try{
    const str = localStorage.getItem(STORAGE_KEY);
    return str ? JSON.parse(str) : {};
  }catch(e){
    console.warn('Could not parse stored custom quotes', e);
    return {};
  }
}

function saveCustomQuotes(obj){
  try{
    localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
  }catch(e){
    console.warn('Could not save custom quotes', e);
  }
}

function setMood(mood){
  if(!moods[mood]) return;
  const custom = loadCustomQuotes();
  const quote = (custom[mood] && custom[mood].trim()) ? custom[mood] : moods[mood].defaultQuote;

  // Update UI
  currentMoodEl.textContent = mood.charAt(0).toUpperCase() + mood.slice(1);
  currentQuoteEl.textContent = quote;

  // Update background with smooth transition
  document.body.style.backgroundColor = moods[mood].color;

  // Save last mood
  try{ localStorage.setItem(LAST_MOOD_KEY, mood); }catch(e){/* ignore */}
}

// Attach click handler using event delegation
moodButtons.addEventListener('click', (e)=>{
  const btn = e.target.closest('.mood-btn');
  if(!btn) return;
  const mood = btn.dataset.mood;
  setMood(mood);
});

// Custom quote flow — asks user for the mood and quote via prompt (simple & low friction)
customQuoteBtn.addEventListener('click', ()=>{
  const mood = prompt('Which mood would you like to add a custom quote for? (happy, sad, angry, tired, excited)')?.trim()?.toLowerCase();
  if(!mood || !moods[mood]){
    alert('Invalid mood. Please use one of: happy, sad, angry, tired, excited.');
    return;
  }
  const quote = prompt(`Enter your custom quote for ${mood} (leave empty to cancel):`);
  if(quote === null) return; // cancelled
  const custom = loadCustomQuotes();
  if(!quote.trim()){
    // empty means clear custom
    delete custom[mood];
  } else {
    custom[mood] = quote.trim();
  }
  saveCustomQuotes(custom);
  alert('Custom quote saved for ' + mood + '.');
  // If currently showing that mood, update UI
  const last = localStorage.getItem(LAST_MOOD_KEY);
  if(last === mood) setMood(mood);
});

resetBtn.addEventListener('click', ()=>{
  if(!confirm('Reset all custom quotes to defaults?')) return;
  try{ localStorage.removeItem(STORAGE_KEY); }catch(e){/* ignore */}
  alert('Custom quotes cleared.');
  // update display for current mood
  const last = localStorage.getItem(LAST_MOOD_KEY);
  if(last) setMood(last);
});

// Restore last mood on load
window.addEventListener('DOMContentLoaded', ()=>{
  // ensure CSS variables read correctly — map values if missing
  Object.keys(moods).forEach(key=>{
    if(!moods[key].color) moods[key].color = '#ffffff';
  });

  const last = localStorage.getItem(LAST_MOOD_KEY);
  if(last && moods[last]){
    setTimeout(()=> setMood(last), 80); // slight delay for pleasant transition
  }
});