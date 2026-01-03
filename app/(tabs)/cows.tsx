import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Modal,
    TextInput,
    Alert,
    ActivityIndicator,
    Platform,
    SafeAreaView
} from 'react-native';
import { Plus, Trash2, Edit2, X, Search, Filter } from 'lucide-react-native';
import api from '../../api/client';

interface Cow {
    id: number;
    tagNumber: string;
    breed: string;
    age: number;
    healthStatus: string;
    entryDate: string;
}

export default function CowsScreen() {
    const [cows, setCows] = useState<Cow[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingCow, setEditingCow] = useState<Cow | null>(null);

    // Form State
    const [tagNumber, setTagNumber] = useState('');
    const [breed, setBreed] = useState('');
    const [age, setAge] = useState('');
    const [healthStatus, setHealthStatus] = useState('Healthy');

    const fetchCows = async () => {
        try {
            const response = await api.get<Cow[]>('/cows');
            setCows(response.data);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to fetch cows');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchCows();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchCows();
    };

    const handleDelete = (id: number) => {
        Alert.alert(
            'Delete Cow',
            'Are you sure you want to delete this cow?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.delete(`/cows/${id}`);
                            fetchCows();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete cow');
                        }
                    },
                },
            ]
        );
    };

    const handleSubmit = async () => {
        try {
            const payload = {
                tagNumber,
                breed,
                age: Number(age),
                healthStatus
            };

            if (editingCow) {
                await api.put(`/cows/${editingCow.id}`, payload);
            } else {
                await api.post('/cows', payload);
            }

            setModalVisible(false);
            resetForm();
            fetchCows();
        } catch (error) {
            Alert.alert('Error', editingCow ? "Failed to update cow" : "Failed to create cow");
        }
    };

    const openModal = (cow?: Cow) => {
        if (cow) {
            setEditingCow(cow);
            setTagNumber(cow.tagNumber);
            setBreed(cow.breed);
            setAge(cow.age.toString());
            setHealthStatus(cow.healthStatus);
        } else {
            resetForm();
        }
        setModalVisible(true);
    };

    const resetForm = () => {
        setEditingCow(null);
        setTagNumber('');
        setBreed('');
        setAge('');
        setHealthStatus('Healthy');
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Healthy': return { bg: '#dcfce7', text: '#15803d' };
            case 'Sick': return { bg: '#fee2e2', text: '#b91c1c' };
            case 'Pregnant': return { bg: '#f3e8ff', text: '#7e22ce' };
            case 'Dry': return { bg: '#ffedd5', text: '#c2410c' };
            default: return { bg: '#f3f4f6', text: '#374151' };
        }
    };

    const renderItem = ({ item }: { item: Cow }) => {
        const statusStyle = getStatusColor(item.healthStatus);

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.tagNumber}>#{item.tagNumber}</Text>
                    <View style={[styles.badge, { backgroundColor: statusStyle.bg }]}>
                        <Text style={[styles.badgeText, { color: statusStyle.text }]}>{item.healthStatus}</Text>
                    </View>
                </View>

                <View style={styles.cardBody}>
                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Breed:</Text>
                        <Text style={styles.value}>{item.breed}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Age:</Text>
                        <Text style={styles.value}>{item.age} years</Text>
                    </View>
                </View>

                <View style={styles.cardActions}>
                    <TouchableOpacity onPress={() => openModal(item)} style={styles.actionButton}>
                        <Edit2 size={20} color="#2563eb" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.actionButton}>
                        <Trash2 size={20} color="#dc2626" />
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Cow Inventory</Text>
                <TouchableOpacity onPress={() => openModal()} style={styles.addButton}>
                    <Plus color="#fff" size={24} />
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#16a34a" style={styles.center} />
            ) : (
                <FlatList
                    data={cows}
                    renderItem={renderItem}
                    keyExtractor={item => item.id.toString()}
                    contentContainerStyle={styles.list}
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>No cows found.</Text>
                        </View>
                    }
                />
            )}

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{editingCow ? 'Edit Cow' : 'Add New Cow'}</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <X size={24} color="#6b7280" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.form}>
                            <Text style={styles.inputLabel}>Tag Number</Text>
                            <TextInput
                                style={styles.input}
                                value={tagNumber}
                                onChangeText={setTagNumber}
                                placeholder="e.g. 101"
                            />

                            <Text style={styles.inputLabel}>Breed</Text>
                            <TextInput
                                style={styles.input}
                                value={breed}
                                onChangeText={setBreed}
                                placeholder="e.g. Holstein"
                            />

                            <Text style={styles.inputLabel}>Age (Years)</Text>
                            <TextInput
                                style={styles.input}
                                value={age}
                                onChangeText={setAge}
                                keyboardType="numeric"
                                placeholder="0"
                            />

                            <Text style={styles.inputLabel}>Health Status</Text>
                            <View style={styles.statusOptions}>
                                {['Healthy', 'Sick', 'Pregnant', 'Dry'].map((status) => (
                                    <TouchableOpacity
                                        key={status}
                                        style={[
                                            styles.statusOption,
                                            healthStatus === status && styles.statusOptionSelected
                                        ]}
                                        onPress={() => setHealthStatus(status)}
                                    >
                                        <Text style={[
                                            styles.statusOptionText,
                                            healthStatus === status && styles.statusOptionTextSelected
                                        ]}>{status}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
                                <Text style={styles.submitButtonText}>
                                    {editingCow ? 'Save Changes' : 'Add Cow'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f3f4f6',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111827',
    },
    addButton: {
        backgroundColor: '#16a34a',
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        padding: 16,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    tagNumber: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '600',
    },
    cardBody: {
        marginBottom: 12,
    },
    infoRow: {
        flexDirection: 'row',
        marginBottom: 4,
    },
    label: {
        fontSize: 14,
        color: '#6b7280',
        width: 60,
    },
    value: {
        fontSize: 14,
        color: '#111827',
        fontWeight: '500',
    },
    cardActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        borderTopWidth: 1,
        borderTopColor: '#f3f4f6',
        paddingTop: 12,
        gap: 16,
    },
    actionButton: {
        padding: 4,
    },
    emptyState: {
        padding: 40,
        alignItems: 'center',
    },
    emptyText: {
        color: '#6b7280',
        fontSize: 16,
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 24,
        maxHeight: '90%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#111827',
    },
    form: {
        gap: 16,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#374151',
        marginBottom: 4,
    },
    input: {
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
    },
    statusOptions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    statusOption: {
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    statusOptionSelected: {
        backgroundColor: '#16a34a',
        borderColor: '#16a34a',
    },
    statusOptionText: {
        color: '#374151',
        fontSize: 14,
    },
    statusOptionTextSelected: {
        color: '#fff',
    },
    submitButton: {
        backgroundColor: '#16a34a',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 8,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
