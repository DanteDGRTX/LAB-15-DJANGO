from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.test import APITestCase


class JWTAuthenticationTests(APITestCase):
    def setUp(self):
        self.username = 'dante_test'
        self.password = 'Shopy2026!'
        self.user = User.objects.create_user(
            username=self.username,
            password=self.password,
            email='dante@shopydg.pe'
        )

    def test_acceso_publico_sin_token_responde_200(self):
        """GET /api/publico debe responder 200 sin necesidad de token JWT."""
        response = self.client.get('/api/publico')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data.get('mensaje'), 'acceso publico')

    def test_acceso_privado_sin_token_responde_401(self):
        """GET /api/privado sin token debe responder 401 Unauthorized."""
        response = self.client.get('/api/privado')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_obtener_par_de_tokens_jwt(self):
        """POST /api/token/ con credenciales válidas debe devolver access y refresh."""
        response = self.client.post('/api/token/', {
            'username': self.username,
            'password': self.password,
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_acceso_privado_con_token_bearer_responde_200(self):
        """GET /api/privado con Authorization: Bearer <access> debe responder 200 y 'acceso privado'."""
        token_resp = self.client.post('/api/token/', {
            'username': self.username,
            'password': self.password,
        }, format='json')
        access_token = token_resp.data['access']

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        response = self.client.get('/api/privado')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data.get('mensaje'), 'acceso privado')
        self.assertEqual(response.data.get('usuario'), self.username)

    def test_refrescar_token_jwt(self):
        """POST /api/token/refresh/ con un refresh token válido devuelve un nuevo access token."""
        token_resp = self.client.post('/api/token/', {
            'username': self.username,
            'password': self.password,
        }, format='json')
        refresh_token = token_resp.data['refresh']

        refresh_resp = self.client.post('/api/token/refresh/', {
            'refresh': refresh_token,
        }, format='json')
        self.assertEqual(refresh_resp.status_code, status.HTTP_200_OK)
        self.assertIn('access', refresh_resp.data)
