import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Linking,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import Purchases, { PurchasesOffering, PurchasesPackage } from 'react-native-purchases';

const TERMS_URL = 'https://calme.lafloryal.com/terms';
const PRIVACY_URL = 'https://calme.lafloryal.com/privacy';

export default function Paywall({ onClose = () => { } }) {
    const [offerings, setOfferings] = useState<PurchasesOffering | undefined>(undefined);
    const [loading, setLoading] = useState(false);
    const [restoring, setRestoring] = useState(false);
    const [activeEntitlement, setActiveEntitlement] = useState(false);

    useEffect(() => {
        loadOfferings();
        checkStatus();
    }, []);

    // -----------------------------
    // Load RevenueCat products
    // -----------------------------
    const loadOfferings = async () => {
        try {
            const res = await Purchases.getOfferings();
            setOfferings(res?.current as PurchasesOffering | undefined);
        } catch (e) {
            console.log('Offerings error:', e);
        }
    };

    // -----------------------------
    // Check subscription status
    // -----------------------------
    const checkStatus = async () => {
        try {
            const info = await Purchases.getCustomerInfo();
            const isPro = info.entitlements.active.pro;
            setActiveEntitlement(!!isPro);
        } catch (e) {
            console.log('Status error:', e);
        }
    };

    // -----------------------------
    // Purchase
    // -----------------------------
    const buyPackage = async (pkg: PurchasesPackage) => {
        try {
            setLoading(true);

            const purchase = await Purchases.purchasePackage(pkg);

            const isPro = purchase.customerInfo.entitlements.active.pro;
            setActiveEntitlement(!!isPro);

            if (isPro) {
                Alert.alert('Success', 'Premium Activated');
                onClose();
            }
        } catch (e) {
            if (!(e as any).userCancelled) {
                Alert.alert('Error', (e as any).message || 'Purchase failed');
            }
        } finally {
            setLoading(false);
        }
    };

    // -----------------------------
    // Restore purchases
    // -----------------------------
    const restore = async () => {
        try {
            setRestoring(true);

            const info = await Purchases.restorePurchases();
            const isPro = info.entitlements.active.pro;

            setActiveEntitlement(!!isPro);

            if (isPro) {
                Alert.alert('Restored', 'Premium is active on this device');
                onClose();
            } else {
                Alert.alert('No Active Purchase', 'Nothing to restore');
            }
        } catch (e) {
            Alert.alert('Error', 'Restore failed');
        } finally {
            setRestoring(false);
        }
    };

    const openLink = (url: string) => Linking.openURL(url);

    // If user already premium
    if (activeEntitlement) return null;

    return (
        <Modal transparent animationType="fade" visible={true}>
            <View style={styles.backdrop}>
                <View style={styles.container}>
                    <ScrollView>

                        <Text style={styles.title}>Go Premium</Text>
                        <Text style={styles.subtitle}>
                            Unlock full access. Cancel anytime.
                        </Text>

                        {/* -----------------------------
                Dynamic RevenueCat Packages
            ----------------------------- */}
                        {offerings?.availablePackages?.map((pkg: PurchasesPackage) => (
                            <TouchableOpacity
                                key={pkg.identifier}
                                style={styles.card}
                                onPress={() => buyPackage(pkg)}
                                disabled={loading}
                            >
                                <View>
                                    <Text style={styles.planTitle}>
                                        {pkg.product.title}
                                    </Text>

                                    <Text style={styles.price}>
                                        {pkg.product.priceString}
                                    </Text>

                                    {pkg.product.introPrice && (
                                        <Text style={styles.trial}>
                                            Free Trial Available
                                        </Text>
                                    )}
                                </View>

                                {loading && <ActivityIndicator />}
                            </TouchableOpacity>
                        ))}

                        {/* Restore */}
                        <TouchableOpacity
                            style={styles.restore}
                            onPress={restore}
                            disabled={restoring}
                        >
                            <Text style={styles.restoreText}>
                                {restoring ? 'Restoring...' : 'Restore Purchases'}
                            </Text>
                        </TouchableOpacity>

                        {/* Legal */}
                        <Text style={styles.legal}>
                            Auto-renewable subscription. Cancel anytime in App Store settings.
                        </Text>

                        <View style={styles.links}>
                            <Text onPress={() => openLink(TERMS_URL)} style={styles.link}>
                                Terms
                            </Text>
                            <Text> | </Text>
                            <Text onPress={() => openLink(PRIVACY_URL)} style={styles.link}>
                                Privacy
                            </Text>
                        </View>

                        {/* Close */}
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.close}>Not Now</Text>
                        </TouchableOpacity>

                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        backgroundColor: '#fff',
        width: 340,
        borderRadius: 20,
        padding: 20,
        maxHeight: 600,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    subtitle: {
        textAlign: 'center',
        marginVertical: 10,
        color: '#666',
    },
    card: {
        padding: 15,
        borderRadius: 12,
        backgroundColor: '#f6f6f6',
        marginVertical: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    planTitle: {
        fontWeight: '600',
    },
    price: {
        marginTop: 4,
        fontSize: 16,
    },
    trial: {
        color: 'green',
        marginTop: 4,
        fontSize: 12,
    },
    restore: {
        marginTop: 15,
        padding: 10,
        backgroundColor: '#eee',
        borderRadius: 10,
        alignItems: 'center',
    },
    restoreText: {
        color: '#333',
    },
    legal: {
        marginTop: 10,
        fontSize: 11,
        textAlign: 'center',
        color: '#777',
    },
    links: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 10,
    },
    link: {
        color: '#2a6',
    },
    close: {
        textAlign: 'center',
        marginTop: 15,
        color: '#999',
    },
});