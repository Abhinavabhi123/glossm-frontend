import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  components: {
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#13213C', // Default border color
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#13213C', // Hover border color
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#13213C',   // Focused border color
          },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        input: {
          // Override autofill background and text color in Chrome
          '&:-webkit-autofill': {
            WebkitBoxShadow: '0 0 0px 1000px #fff inset !important',
            boxShadow: '0 0 0px 1000px #fff inset !important',
            WebkitTextFillColor: '#000 !important',
          },
        },
      },
    },
  },
});

export default theme;
