package com.sheield.ai

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.sheield.ai.ui.screens.*
import com.sheield.ai.ui.theme.SHEieldAITheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            SHEieldAITheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = androidx.compose.material3.MaterialTheme.colorScheme.background
                ) {
                    val navController = rememberNavController()

                    NavHost(
                        navController = navController,
                        startDestination = Destinations.SPLASH
                    ) {
                        composable(Destinations.SPLASH) {
                            SplashScreen(
                                onNavigate = {
                                    navController.navigate(Destinations.ONBOARDING) {
                                        popUpTo(Destinations.SPLASH) { inclusive = true }
                                    }
                                }
                            )
                        }
                        composable(Destinations.ONBOARDING) {
                            OnboardingScreen(
                                onNavigate = {
                                    navController.navigate(Destinations.LOGIN) {
                                        popUpTo(Destinations.ONBOARDING) { inclusive = true }
                                    }
                                }
                            )
                        }
                        composable(Destinations.LOGIN) {
                            LoginScreen(
                                onLoginSuccess = {
                                    navController.navigate(Destinations.DASHBOARD) {
                                        popUpTo(Destinations.LOGIN) { inclusive = true }
                                    }
                                }
                            )
                        }
                        composable(Destinations.DASHBOARD) {
                            DashboardScreen(
                                onNavigate = { destination ->
                                    navController.navigate(destination)
                                }
                            )
                        }
                        composable(Destinations.SAFE_ROUTE) {
                            SafeRouteScreen(onBack = { navController.popBackStack() })
                        }
                        composable(Destinations.GUARDIAN) {
                            GuardianScreen(onBack = { navController.popBackStack() })
                        }
                        composable(Destinations.SAFETY_MAP) {
                            SafetyMapScreen()
                        }
                        composable(Destinations.ALERTS) {
                            LiveAlertsScreen()
                        }
                        composable(Destinations.INTELLIGENCE) {
                            IntelligenceScreen()
                        }
                        composable(Destinations.RIDE_VERIFICATION) {
                            RideVerificationScreen(onBack = { navController.popBackStack() })
                        }
                        composable(Destinations.SILENT_SOS) {
                            SilentSosScreen(onBack = {
                                navController.navigate(Destinations.EMERGENCY_SOS)
                            })
                        }
                        composable(Destinations.EMERGENCY_SOS) {
                            EmergencySosScreen()
                        }
                        composable(Destinations.ZONE_FINDER) {
                            ZoneFinderScreen(onBack = { navController.popBackStack() })
                        }
                        composable(Destinations.INCIDENT_REPORTING) {
                            IncidentReportingScreen(onBack = { navController.popBackStack() })
                        }
                        composable(Destinations.VOICE_ASSISTANT) {
                            VoiceAssistantScreen(onBack = { navController.popBackStack() })
                        }
                        composable(Destinations.COMMUNITY) {
                            CommunityScreen()
                        }
                        composable(Destinations.NOTIFICATIONS) {
                            NotificationsScreen()
                        }
                        composable(Destinations.PROFILE) {
                            ProfileScreen(
                                onLogout = {
                                    navController.navigate(Destinations.LOGIN) {
                                        popUpTo(Destinations.DASHBOARD) { inclusive = true }
                                    }
                                }
                            )
                        }
                    }
                }
            }
        }
    }
}
