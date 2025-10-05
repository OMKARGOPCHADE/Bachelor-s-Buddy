import {Database, getDatabase, ref, set} from 'firebase/database'
import {app} from './firebaseapp.js'

const db = getDatabase(app);

const putData = ()=>{
    set(ref(db,'useres/omkar'),{
        id:'1',
        name:'omkar',
        email:'abc@gmail.com'
    })
}
putData()