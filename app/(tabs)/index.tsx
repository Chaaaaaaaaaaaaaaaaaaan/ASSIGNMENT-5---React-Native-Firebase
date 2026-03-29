import React, { useEffect, useState } from 'react';
import {
    Button,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { useRouter } from 'expo-router';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
} from 'firebase/firestore';

import { auth, db } from '../../firebaseConfig';

export default function TodoScreen() {
  const router = useRouter();
  const [user, setUser] = useState(auth.currentUser);
  const [isInitializing, setIsInitializing] = useState(true);
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState<any[]>([]);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsInitializing(false);
    });
    return unsubAuth;
  }, []);

  useEffect(() => {
    if (!isInitializing && !user) {
      router.replace('/login');
    }
  }, [isInitializing, user, router]);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      return;
    }

    const q = query(
      collection(db, 'users', user.uid, 'tasks'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTasks(snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })));
    });

    return unsubscribe;
  }, [user]);

  const addTask = async () => {
    if (!user) return;
    if (!task.trim()) return;

    await addDoc(collection(db, 'users', user.uid, 'tasks'), {
      text: task,
      completed: false,
      createdAt: serverTimestamp(),
    });

    setTask('');
  };

  const toggleTask = async (id: string, completed: boolean) => {
    if (!user) return;
    const ref = doc(db, 'users', user.uid, 'tasks', id);
    await updateDoc(ref, { completed: !completed });
  };

  const deleteTask = async (id: string) => {
    if (!user) return;
    const ref = doc(db, 'users', user.uid, 'tasks', id);
    await deleteDoc(ref);
  };

if (isInitializing) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}> 
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!user) {
    return null; // redirect is handled in useEffect
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Tasks</Text>
        <Button title="Logout" onPress={() => signOut(auth)} />
      </View>

      <View style={styles.addContainer}>
        <TextInput
          style={styles.input}
          placeholder="New task..."
          value={task}
          onChangeText={setTask}
        />
        <Button title="Add" onPress={addTask} />
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text>No tasks yet</Text>}
        renderItem={({ item }) => (
          <View style={styles.taskItem}>
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => toggleTask(item.id, item.completed)}
            >
              <Text style={item.completed && styles.completed}>
                {item.text}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => deleteTask(item.id)}>
              <Text style={{ color: 'red' }}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: { fontSize: 22, fontWeight: 'bold' },
  input: {
    borderWidth: 1,
    padding: 10,
    flex: 1,
    marginRight: 10,
  },
  addContainer: {
    flexDirection: 'row',
    marginVertical: 10,
  },
  taskItem: {
    flexDirection: 'row',
    padding: 10,
    borderBottomWidth: 1,
  },
  completed: {
    textDecorationLine: 'line-through',
    color: 'gray',
  },
});