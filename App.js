import { createContext, useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// 4. State Manajemen (Context API untuk berbagi data antar layar)
const PostContext = createContext();
const Stack = createNativeStackNavigator();

function BottomNav({ navigation, active, firstGempa }) {
  return (
    <View style={styles.bottomNav}>
      <Pressable
        style={[styles.navButton, active === 'Home' && styles.navButtonActive]}
        onPress={() => navigation.navigate('Home')}
      >
        <Text style={[styles.navText, active === 'Home' && styles.navTextActive]}>
          Beranda
        </Text>
      </Pressable>
      <Pressable
        style={[styles.navButton, active === 'Detail' && styles.navButtonActive]}
        onPress={() => firstGempa && navigation.navigate('Detail', { gempa: firstGempa })}
      >
        <Text style={[styles.navText, active === 'Detail' && styles.navTextActive]}>
          Gempa Terbaru
        </Text>
      </Pressable>
    </View>
  );
}

function HomeScreen({ navigation }) {
  const { posts, loading, keyword, setKeyword } = useContext(PostContext);

  const filtered = posts.filter((item) =>
    item.Wilayah?.toLowerCase().includes(keyword.toLowerCase())
  );

  return (
    // 6. Handling Keyboard
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.inner}>
          {/* 2. Komponen Input Interaksi */}
          <TextInput
            style={styles.input}
            placeholder="Cari wilayah gempa..."
            value={keyword}
            onChangeText={setKeyword}
          />

          {loading ? (
            <ActivityIndicator size="large" color="#2563eb" />
          ) : (
            <FlatList
              data={filtered}
              keyExtractor={(item, index) => item.DateTime || String(index)}
              renderItem={({ item }) => (
                // 3. Navigasi (berpindah ke layar Detail dengan membawa data)
                <Pressable
                  style={styles.card}
                  onPress={() => navigation.navigate('Detail', { gempa: item })}
                >
                  <Text style={styles.cardTitle}>M {item.Magnitude} - {item.Wilayah}</Text>
                  <Text style={styles.detailBody}>{item.Tanggal} | {item.Jam}</Text>
                </Pressable>
              )}
            />
          )}
        </View>
      </TouchableWithoutFeedback>
      <BottomNav navigation={navigation} active="Home" firstGempa={posts[0]} />
    </KeyboardAvoidingView>
  );
}

function DetailScreen({ route, navigation }) {
  const { gempa } = route.params;

  return (
    <View style={styles.container}>
      <View style={styles.inner}>
        <View style={styles.card}>
          <Text style={styles.detailTitle}>{gempa.Wilayah}</Text>
          <Text style={styles.detailBody}>Magnitudo: {gempa.Magnitude}</Text>
          <Text style={styles.detailBody}>Kedalaman: {gempa.Kedalaman}</Text>
          <Text style={styles.detailBody}>Waktu: {gempa.Tanggal} {gempa.Jam}</Text>
          <Text style={styles.detailBody}>Koordinat: {gempa.Lintang}, {gempa.Bujur}</Text>
          <Text style={styles.detailBody}>Potensi: {gempa.Potensi}</Text>
        </View>
      </View>
      <BottomNav navigation={navigation} active="Detail" firstGempa={gempa} />
    </View>
  );
}

export default function App() {
  // 4. State Manajemen (useState)
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');

  // 5. Fetch API (BMKG Gempa Terkini)
  useEffect(() => {
    const ambilData = async () => {
      try {
        const res = await fetch('https://data.bmkg.go.id/DataMKG/TEWS/gempaterkini.json');
        const json = await res.json();
        setPosts(json.Infogempa?.gempa ?? []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    ambilData();
  }, []);

  return (
    <PostContext.Provider value={{ posts, loading, keyword, setKeyword }}>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Info Gempa BMKG' }} />
          <Stack.Screen name="Detail" component={DetailScreen} options={{ title: 'Detail Gempa' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </PostContext.Provider>
  );
}

// 1. Styling dan Layouting
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  inner: {
    flex: 1,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#111827',
  },
  detailBody: {
    fontSize: 14,
    lineHeight: 20,
    color: '#374151',
  },
  bottomNav: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f5f5f5',
  },
  navButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
  },
  navButtonActive: {
    backgroundColor: '#2563eb',
  },
  navText: {
    fontWeight: '600',
    color: '#374151',
  },
  navTextActive: {
    color: '#ffffff',
  },
});
