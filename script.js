$(document).ready(function() {
    
    const savedData = JSON.parse(localStorage.getItem('calculatorData')) || {};
    $('#principal').val(savedData.principal || 10000);
    $('#rate').val(savedData.rate || 10);
    const savedUnit = savedData.unit || 'months';
    $('input[name="periodUnit"][value="' + savedUnit + '"]').prop('checked', true);
    $('#time-' + savedUnit).val(savedData.time || 1);
    const savedType = savedData.interestType || 'simple';
    $('input[value="' + savedType + '"]').prop('checked', true);

    // Show/hide time inputs based on selected unit
    if (savedUnit === 'years') {
        $('#time-years').show();
        $('#time-months').hide();
    } else {
        $('#time-months').show();
        $('#time-years').hide();
    }

    // Function to calculate and update
    function calculateInterest() {
        const principal = parseFloat($('#principal').val()) || 0;
        const rate = parseFloat($('#rate').val()) || 0;
        const unit = $('input[name="periodUnit"]:checked').val();
        const time = parseFloat($('#time-' + unit).val()) || 0;
        const type = $('input[name="interestType"]:checked').val();

        let interest = 0;
        let total = 0;

        if (principal > 0 && rate > 0 && time > 0) {
            let timeInYears = time;
            if (unit === 'months') {
                timeInYears = time / 12;
            }

            if (type === 'simple') {
                interest = principal * (rate / 100) * timeInYears;
                total = principal + interest;
            } else { // compound
                const rateDecimal = rate / 100;
                let n = unit === 'months' ? 12 : 1; // compounding frequency
                total = principal * Math.pow(1 + rateDecimal / n, n * timeInYears);
                interest = total - principal;
            }

            // Round to 2 decimal places
            interest = Math.round(interest * 100) / 100;
            total = Math.round(total * 100) / 100;
        } else {
            total = principal > 0 ? principal : 0;
        }

        $('#interest').val(interest.toLocaleString('en-IN', { maximumFractionDigits: 2 }));
        $('#principalAmount').val(principal.toLocaleString('en-IN', { maximumFractionDigits: 2 }));
        $('#total').val(total.toLocaleString('en-IN', { maximumFractionDigits: 2 }));
    }

    // Function to set max for time input based on unit
    function setTimeMax() {
        const unit = $('input[name="periodUnit"]:checked').val();
        const max = unit === 'years' ? 10 : 120;
        $('#time-' + unit).attr('max', max);
        // If current value exceeds new max, set to max
        const currentTime = parseFloat($('#time-' + unit).val()) || 0;
        if (currentTime > max) {
            $('#time-' + unit).val(max);
        }
    }

    // Set initial max
    setTimeMax();

    // Event listeners for realtime calculation
    $('#principal, #rate, #time-years, #time-months').on('input', function() {
        calculateInterest();
        // Save data
        const unit = $('input[name="periodUnit"]:checked').val();
        const data = {
            principal: parseFloat($('#principal').val()) || 0,
            rate: parseFloat($('#rate').val()) || 0,
            time: parseFloat($('#time-' + unit).val()) || 0,
            unit: unit,
            interestType: $('input[name="interestType"]:checked').val()
        };
        localStorage.setItem('calculatorData', JSON.stringify(data));
    });

    $('input[name="periodUnit"], input[name="interestType"]').on('change', function() {
        if ($(this).attr('name') === 'periodUnit') {
            const unit = $(this).val();
            // Show/hide time inputs
            if (unit === 'years') {
                $('#time-years').show();
                $('#time-months').hide();
            } else {
                $('#time-months').show();
                $('#time-years').hide();
            }
            setTimeMax();
            // Update active class on period boxes
            $('.period-box').removeClass('active');
            $('.period-box[data-unit="' + unit + '"]').addClass('active');
        }
        calculateInterest();
        // Save data
        const unit = $('input[name="periodUnit"]:checked').val();
        const data = {
            principal: parseFloat($('#principal').val()) || 0,
            rate: parseFloat($('#rate').val()) || 0,
            time: parseFloat($('#time-' + unit).val()) || 0,
            unit: unit,
            interestType: $('input[name="interestType"]:checked').val()
        };
        localStorage.setItem('calculatorData', JSON.stringify(data));
    });

    // Click handler for period boxes
    $('.period-box').on('click', function() {
        const unit = $(this).data('unit');
        $('input[name="periodUnit"][value="' + unit + '"]').prop('checked', true).trigger('change');
    });

    // Initial calculation
    calculateInterest();

    // Print function for calculator section
    window.printCalculator = function() {
        console.log('Print button clicked');
        if (typeof html2pdf === 'undefined') {
            console.error('html2pdf library not loaded');
            alert('PDF library not available. Please check your internet connection or try again later.');
            return;
        }
        const element = document.querySelector('.card');
        if (!element) {
            console.error('Calculator card element not found');
            alert('Calculator element not found.');
            return;
        }
        const opt = {
            margin: 1,
            filename: 'calculator-statement.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        };
        try {
            html2pdf().set(opt).from(element).save();
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('An error occurred while generating the PDF. Please try again.');
        }
    };

    // Function to bind modal events
    function bindModalEvents() {
        // Hide all modals first
        $('.modal').modal('hide');

        // Home
        let homeTimeout;
        $('.home-link').off('mouseenter mouseleave').on('mouseenter', function() {
            // Hide other modals
            $('#featuresModal, #pricingModal').modal('hide');
            clearTimeout(homeTimeout);
            $('#homeModal').modal('show');
        }).on('mouseleave', function() {
            homeTimeout = setTimeout(function() {
                $('#homeModal').modal('hide');
            }, 200);
        });

        $('#homeModal').off('mouseenter mouseleave').on('mouseenter', function() {
            clearTimeout(homeTimeout);
        }).on('mouseleave', function() {
            homeTimeout = setTimeout(function() {
                $('#homeModal').modal('hide');
            }, 200);
        });

        // Features
        let featuresTimeout;
        $('.features-link').off('mouseenter mouseleave').on('mouseenter', function() {
            // Hide other modals
            $('#homeModal, #pricingModal').modal('hide');
            clearTimeout(featuresTimeout);
            $('#featuresModal').modal('show');
        }).on('mouseleave', function() {
            featuresTimeout = setTimeout(function() {
                $('#featuresModal').modal('hide');
            }, 200);
        });

        $('#featuresModal').off('mouseenter mouseleave').on('mouseenter', function() {
            clearTimeout(featuresTimeout);
        }).on('mouseleave', function() {
            featuresTimeout = setTimeout(function() {
                $('#featuresModal').modal('hide');
            }, 200);
        });

        // Pricing
        let pricingTimeout;
        $('.pricing-link').off('mouseenter mouseleave').on('mouseenter', function() {
            // Hide other modals
            $('#homeModal, #featuresModal').modal('hide');
            clearTimeout(pricingTimeout);
            $('#pricingModal').modal('show');
        }).on('mouseleave', function() {
            pricingTimeout = setTimeout(function() {
                $('#pricingModal').modal('hide');
            }, 200);
        });

        $('#pricingModal').off('mouseenter mouseleave').on('mouseenter', function() {
            clearTimeout(pricingTimeout);
        }).on('mouseleave', function() {
            pricingTimeout = setTimeout(function() {
                $('#pricingModal').modal('hide');
            }, 200);
        });
    }

    // Bind events initially if desktop
    if (window.innerWidth >= 992) {
        bindModalEvents();
    }

    // Resize handler
    $(window).on('resize', function() {
        if (window.innerWidth < 992) {
            // Hide all modals on mobile
            $('.modal').modal('hide');
        } else {
            // Rebind on desktop
            bindModalEvents();
        }
    });
});

